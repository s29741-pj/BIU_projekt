import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { coursesService, userService, supportService } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";
import {
	Users,
	BookOpen,
	DollarSign,
	TrendingUp,
	UserPlus,
	AlertCircle,
	CheckCircle,
	Clock,
	Settings,
	FileText,
	BarChart3,
	Search,
	Filter,
} from "lucide-react";
import { toast } from "sonner";
import { UserFormModal, SupportResponseModal } from "@/pages";

export function AdminPanel() {
	const [activeTab, setActiveTab] = useState("overview");
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	// Stan dla modala użytkownika
	const [isUserModalOpen, setIsUserModalOpen] = useState(false);
	const [selectedUser, setSelectedUser] = useState(null);
	// Stan dla modala odpowiedzi support
	const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
	const [selectedTicket, setSelectedTicket] = useState(null);

	// Statystyki przeglądu — liczone realnie na backendzie
	const { data: adminStats } = useQuery({
		queryKey: ["admin", "stats"],
		queryFn: () => coursesService.getAdminStats().then(r => r.data),
	});

	const stats = [
		{
			title: "Użytkownicy",
			value: adminStats?.usersCount?.toLocaleString("pl-PL") ?? "—",
			icon: Users,
			color: "blue",
		},
		{
			title: "Opublikowane kursy",
			value: adminStats?.publishedCoursesCount?.toLocaleString("pl-PL") ?? "—",
			icon: BookOpen,
			color: "purple",
		},
		{
			title: "Przychody (łącznie)",
			value: adminStats
				? `${adminStats.totalRevenue.toLocaleString("pl-PL")} zł`
				: "—",
			icon: DollarSign,
			color: "green",
		},
		{
			title: "Ukończone lekcje",
			value: adminStats?.completedLessonsCount?.toLocaleString("pl-PL") ?? "—",
			icon: TrendingUp,
			color: "orange",
		},
	];

	// Użytkownicy — z prawdziwego backendu, odświeżane automatycznie
	// (co 10s w tle + zawsze przy powrocie do karty) tak, żeby zmiany
	// zrobione poza tym panelem (np. nowa rejestracja) były widoczne bez ręcznego odświeżania.
	const { data: rawUsers = [] } = useQuery({
		queryKey: ["admin", "users"],
		queryFn: () => userService.getAll().then(r => r.data),
		refetchInterval: 10000,
		refetchOnWindowFocus: true,
	});

	const recentUsers = rawUsers.map(u => ({
		id: u.id,
		name: `${u.firstName} ${u.lastName}`,
		email: u.email,
		joinedAt: u.createdAt?.slice(0, 10),
		role: u.role,
		courses: u.coursesCount,
	}));

	const updateUserMutation = useMutation({
		mutationFn: ({ userId, userData }) => userService.update(userId, userData),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
	});

	const deleteUserMutation = useMutation({
		mutationFn: userId => userService.delete(userId),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
	});

	// Kursy oczekujące na zatwierdzenie — pochodzą z prawdziwego backendu
	const { data: pendingCoursesRaw = [] } = useQuery({
		queryKey: ["courses", "pending"],
		queryFn: () => coursesService.getPending().then(r => r.data),
	});

	const pendingCourses = pendingCoursesRaw.map(c => ({
		id: c.id,
		title: c.title,
		author: c.instructor,
		submittedAt: c.lastUpdated,
		status: c.status,
	}));

	const approveMutation = useMutation({
		mutationFn: courseId => coursesService.approve(courseId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
	});

	const rejectMutation = useMutation({
		mutationFn: courseId => coursesService.reject(courseId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
	});

	const approveCourse = courseId => approveMutation.mutate(courseId);
	const rejectCourse = courseId => rejectMutation.mutate(courseId);

	// Zgłoszenia supportu — z prawdziwego backendu
	const { data: ticketsRaw = [] } = useQuery({
		queryKey: ["support", "tickets"],
		queryFn: () => supportService.getTickets().then(r => r.data),
	});

	const supportTickets = ticketsRaw.map(t => ({
		id: t.id,
		user: t.user,
		subject: t.subject,
		category: t.category,
		status: t.status,
		priority: t.priority,
		createdAt: t.createdAt,
		message: t.message,
	}));

	const updateTicketMutation = useMutation({
		mutationFn: ({ ticketId, updateData }) =>
			supportService.updateTicket(ticketId, updateData),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: ["support", "tickets"] }),
	});

	const getStatusBadge = status => {
		const variants = {
			active: {
				variant: "default",
				label: "Aktywny",
				className: "bg-green-600",
			},
			pending: {
				variant: "secondary",
				label: "Oczekuje",
				className: "bg-yellow-600",
			},
			inactive: {
				variant: "secondary",
				label: "Nieaktywny",
				className: "bg-gray-600",
			},
			open: {
				variant: "destructive",
				label: "Otwarte",
				className: "bg-red-600",
			},
			in_progress: {
				variant: "default",
				label: "W trakcie",
				className: "bg-blue-600",
			},
			closed: {
				variant: "secondary",
				label: "Zamknięte",
				className: "bg-gray-600",
			},
		};
		const config = variants[status] || variants.pending;
		return <Badge className={config.className}>{config.label}</Badge>;
	};

	// const getPriorityBadge = priority => {
	// 	const variants = {
	// 		high: { className: "bg-red-100 text-red-800", label: "Wysoki" },
	// 		medium: { className: "bg-yellow-100 text-yellow-800", label: "Średni" },
	// 		low: { className: "bg-green-100 text-green-800", label: "Niski" },
	// 	};
	// 	const config = variants[priority] || variants.medium;
	// 	return (
	// 		<Badge variant='secondary' className={config.className}>
	// 			{config.label}
	// 		</Badge>
	// 	);
	// };

	// Zmień rolę użytkownika
	const handleRoleChange = (userId, newRole) => {
		updateUserMutation.mutate(
			{ userId, userData: { role: newRole } },
			{
				onSuccess: () => toast.success("Rola zaktualizowana"),
				onError: err =>
					toast.error(
						"Nie udało się zmienić roli: " +
							(err.response?.data?.message ?? err.message),
					),
			},
		);
	};

	// Otwórz modal do edycji użytkownika
	const handleEditUser = user => {
		setSelectedUser(user);
		setIsUserModalOpen(true);
	};

	// Zapisz zmiany danych użytkownika
	const handleSaveUser = async userData => {
		if (!selectedUser) return;
		try {
			await updateUserMutation.mutateAsync({
				userId: selectedUser.id,
				userData: {
					firstName: userData.firstName,
					lastName: userData.lastName,
					role: userData.role,
				},
			});
			toast.success("Dane użytkownika zaktualizowane");
		} catch (err) {
			toast.error(
				"Nie udało się zapisać: " +
					(err.response?.data?.message ?? err.message),
			);
			throw err; // modal nie zamknie się, jeśli zapis się nie powiódł
		}
	};

	// Usuń użytkownika
	const handleDeleteUser = (userId, userName) => {
		if (confirm(`Czy na pewno chcesz usunąć użytkownika "${userName}"?`)) {
			deleteUserMutation.mutate(userId, {
				onSuccess: () => toast.success("Użytkownik usunięty"),
				onError: err =>
					toast.error(
						"Nie udało się usunąć: " +
							(err.response?.data?.message ?? err.message),
					),
			});
		}
	};

	// Otwórz modal odpowiedzi na zgłoszenie
	const handleRespondToTicket = ticket => {
		setSelectedTicket(ticket);
		setIsSupportModalOpen(true);
	};

	// Wyślij odpowiedź na zgłoszenie
	const handleSendResponse = responseData => {
		updateTicketMutation.mutate(
			{
				ticketId: responseData.ticketId,
				updateData: { status: "resolved", response: responseData.message },
			},
			{
				onSuccess: () =>
					toast.success("Odpowiedź wysłana, zgłoszenie zamknięte"),
				onError: err =>
					toast.error(
						"Nie udało się wysłać odpowiedzi: " +
							(err.response?.data?.message ?? err.message),
					),
			},
		);
	};

	return (
		<div className='container mx-auto p-8 space-y-8'>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold text-gray-900 flex items-center gap-3'>
						<Settings className='h-8 w-8' />
						Panel Administratora
					</h1>
					<p className='text-gray-600 mt-1'>
						Zarządzaj platformą, użytkownikami i kursami
					</p>
				</div>
			</div>

			{/* Tabs */}
			<div className='flex gap-2 border-b pb-2'>
				<Button
					variant={activeTab === "overview" ? "default" : "secondary"}
					onClick={() => setActiveTab("overview")}>
					<BarChart3 className='h-4 w-4 mr-2' />
					Przegląd
				</Button>
				<Button
					variant={activeTab === "users" ? "default" : "secondary"}
					onClick={() => setActiveTab("users")}>
					<Users className='h-4 w-4 mr-2' />
					Użytkownicy
				</Button>
				<Button
					variant={activeTab === "courses" ? "default" : "secondary"}
					onClick={() => setActiveTab("courses")}>
					<BookOpen className='h-4 w-4 mr-2' />
					Kursy
				</Button>
				<Button
					variant={activeTab === "support" ? "default" : "secondary"}
					onClick={() => setActiveTab("support")}>
					<AlertCircle className='h-4 w-4 mr-2' />
					Support
				</Button>
			</div>

			{/* Overview Tab */}
			{activeTab === "overview" && (
				<div className='space-y-8'>
					{/* Stats Grid */}
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
						{stats.map(stat => {
							const Icon = stat.icon;
							return (
								<Card key={stat.title} className='p-6'>
									<div className='flex items-center justify-between mb-4'>
										<div className={`p-3 rounded-lg bg-${stat.color}-100`}>
											<Icon className={`h-6 w-6 text-${stat.color}-600`} />
										</div>
									</div>
									<h3 className='text-sm font-medium text-gray-600 mb-1'>
										{stat.title}
									</h3>
									<p className='text-2xl font-bold text-gray-900'>
										{stat.value}
									</p>
								</Card>
							);
						})}
					</div>

					{/* Recent Activity */}
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
						{/* Najnowsi użytkownicy */}
						<Card className='p-6'>
							<h3 className='text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2'>
								<UserPlus className='h-5 w-5' />
								Najnowsi użytkownicy
							</h3>
							<div className='space-y-4'>
								{recentUsers.slice(0, 4).map(user => (
									<div
										key={user.id}
										className='flex items-center justify-between pb-4 border-b last:border-b-0'>
										<div className='flex items-center gap-3'>
											<div className='h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold'>
												{user.name.charAt(0)}
											</div>
											<div>
												<p className='font-medium text-gray-900'>{user.name}</p>
												<p className='text-sm text-gray-600'>{user.email}</p>
											</div>
										</div>
										<div className='text-right'>
											<p className='text-xs text-gray-500'>{user.joinedAt}</p>
										</div>
									</div>
								))}
							</div>
						</Card>

						{/* Kursy do zatwierdzenia */}
						<Card className='p-6'>
							<h3 className='text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2'>
								<Clock className='h-5 w-5' />
								Oczekujące kursy
							</h3>
							<div className='space-y-4'>
								{pendingCourses.map(course => (
									<div
										key={course.id}
										className='pb-4 border-b last:border-b-0'>
										<div className='flex items-start justify-between mb-2'>
											<div className='flex-1'>
												<p className='font-medium text-gray-900'>
													{course.title}
												</p>
												<p className='text-sm text-gray-600'>
													Autor: {course.author}
												</p>
											</div>
											{getStatusBadge(course.status)}
										</div>
										<div className='flex gap-2 mt-3'>
											<Button
												size='sm'
												className='bg-green-600 hover:bg-green-700'
												onClick={() => {
													approveCourse(course.id);
													toast.success(`Kurs "${course.title}" zatwierdzony`);
												}}>
												<CheckCircle className='h-3 w-3 mr-1' />
												Zatwierdź
											</Button>
											<Button
												size='sm'
												variant='destructive'
												onClick={() => {
													rejectCourse(course.id);
													toast.info(`Kurs "${course.title}" odrzucony`);
												}}>
												Odrzuć
											</Button>
											<Button
												size='sm'
												variant='secondary'
												onClick={() =>
													navigate(`/author/courses/${course.id}/preview`)
												}>
												<Eye className='h-3 w-3 mr-1' />
												Podgląd
											</Button>
										</div>
									</div>
								))}
							</div>
						</Card>
					</div>
				</div>
			)}

			{/* Users Tab */}
			{activeTab === "users" && (
				<div className='space-y-6'>
					{/* Users table */}
					<Card>
						<div className='overflow-x-auto'>
							<table className='w-full'>
								<thead className='bg-gray-50 border-b'>
									<tr>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Użytkownik
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Email
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Rola
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Kursy
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Data dołączenia
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Akcje
										</th>
									</tr>
								</thead>
								<tbody className='bg-white divide-y divide-gray-200'>
									{recentUsers.map(user => (
										<tr key={user.id} className='hover:bg-gray-50'>
											<td className='px-6 py-4 whitespace-nowrap'>
												<div className='flex items-center'>
													<div className='h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold'>
														{user.name.charAt(0)}
													</div>
													<div className='ml-3'>
														<p className='font-medium text-gray-900'>
															{user.name}
														</p>
													</div>
												</div>
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600'>
												{user.email}
											</td>
											<td className='px-6 py-4 whitespace-nowrap'>
												<select
													value={user.role}
													onChange={e =>
														handleRoleChange(user.id, e.target.value)
													}
													className='text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500'>
													<option value='student'>Student</option>
													<option value='instructor'>Instruktor</option>
													<option value='admin'>Admin</option>
												</select>
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>
												{user.courses}
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600'>
												{user.joinedAt}
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm'>
												<div className='flex gap-2'>
													<Button
														size='sm'
														variant='outline'
														onClick={() => handleEditUser(user)}>
														Edytuj
													</Button>
													<Button
														size='sm'
														variant='destructive'
														onClick={() =>
															handleDeleteUser(user.id, user.name)
														}>
														Usuń
													</Button>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</Card>
				</div>
			)}

			{/* Courses Tab */}
			{activeTab === "courses" && (
				<div className='space-y-6'>
					<Card>
						<div className='overflow-x-auto'>
							<table className='w-full'>
								<thead className='bg-gray-50 border-b'>
									<tr>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Kurs
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Autor
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Status
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Data dodania
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Akcje
										</th>
									</tr>
								</thead>
								<tbody className='bg-white divide-y divide-gray-200'>
									{pendingCourses.map(course => (
										<tr key={course.id} className='hover:bg-gray-50'>
											<td className='px-6 py-4'>
												<p className='font-medium text-gray-900'>
													{course.title}
												</p>
											</td>
											<td className='px-6 py-4 text-sm text-gray-600'>
												{course.author}
											</td>
											<td className='px-6 py-4'>
												{getStatusBadge(course.status)}
											</td>
											<td className='px-6 py-4 text-sm text-gray-600'>
												{course.submittedAt}
											</td>
											<td className='px-6 py-4'>
												<div className='flex gap-2'>
													<Button
														size='sm'
														className='bg-green-600 hover:bg-green-700'
														onClick={() => {
															approveCourse(course.id);
															toast.success(
																`Kurs "${course.title}" zatwierdzony`,
															);
														}}>
														Zatwierdź
													</Button>
													<Button
														size='sm'
														variant='destructive'
														onClick={() => {
															rejectCourse(course.id);
															toast.info(`Kurs "${course.title}" odrzucony`);
														}}>
														Odrzuć
													</Button>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</Card>
				</div>
			)}

			{/* Support Tab */}
			{activeTab === "support" && (
				<div className='space-y-6'>
					<Card>
						<div className='overflow-x-auto'>
							<table className='w-full'>
								<thead className='bg-gray-50 border-b'>
									<tr>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Użytkownik
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Temat
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Kategoria
										</th>
										{/* <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Priorytet
										</th> */}
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Status
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Data
										</th>
										<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
											Akcje
										</th>
									</tr>
								</thead>
								<tbody className='bg-white divide-y divide-gray-200'>
									{supportTickets.map(ticket => (
										<tr key={ticket.id} className='hover:bg-gray-50'>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>
												{ticket.user}
											</td>
											<td className='px-6 py-4'>
												<p className='font-medium text-gray-900'>
													{ticket.subject}
												</p>
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize'>
												{ticket.category}
											</td>
											{/* <td className='px-6 py-4 whitespace-nowrap'>
												{getPriorityBadge(ticket.priority)}
											</td> */}
											<td className='px-6 py-4 whitespace-nowrap'>
												{getStatusBadge(ticket.status)}
											</td>
											<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600'>
												{ticket.createdAt}
											</td>
											<td className='px-6 py-4 whitespace-nowrap'>
												<Button
													size='sm'
													variant='outline'
													onClick={() => handleRespondToTicket(ticket)}>
													Odpowiedz
												</Button>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</Card>
				</div>
			)}

			{/* Analytics Tab */}

			{/* User Form Modal */}
			<UserFormModal
				isOpen={isUserModalOpen}
				onClose={() => setIsUserModalOpen(false)}
				user={selectedUser}
				onSave={handleSaveUser}
			/>

			<SupportResponseModal
				isOpen={isSupportModalOpen}
				onClose={() => setIsSupportModalOpen(false)}
				ticket={selectedTicket}
				onSend={handleSendResponse}
			/>
		</div>
	);
}
