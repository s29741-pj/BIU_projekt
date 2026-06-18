import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
	BookOpen,
	Plus,
	Eye,
	Edit,
	Trash2,
	Users,
	Star,
	TrendingUp,
	DollarSign,
	Clock,
	PlayCircle,
	CheckCircle,
	XCircle,
	AlertCircle,
	BarChart3,
	Download,
	FileText,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AssignmentReview } from "@/components/elements";
import { getAssignmentsByCourseId } from "@/mocks/data/lessons";
import { coursesService } from "@/api/services";

export function AuthorPanel() {
	const [activeTab, setActiveTab] = useState("courses"); // courses, analytics, earnings
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const { data: rawCourses = [] } = useQuery({
		queryKey: ["courses", "mine"],
		queryFn: () => coursesService.getMine().then(r => r.data),
	});

	// Mapowanie pól backendu na nazwy używane w istniejącym JSX
	const authorCourses = rawCourses.map(c => ({
		...c,
		students: c.studentsCount,
		reviews: c.reviewsCount,
		pendingCommunityNotes: 0, // funkcja community notes nie jest jeszcze w backendzie
	}));

	const deleteMutation = useMutation({
		mutationFn: courseId => coursesService.delete(courseId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
	});

	const submitMutation = useMutation({
		mutationFn: courseId => coursesService.submit(courseId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
	});

	// Przykładowe dane autora
	const authorStats = [
		{
			title: "Opublikowane kursy",
			value: "12",
			icon: BookOpen,
			color: "blue",
		},
		{
			title: "Wszyscy studenci",
			value: "3,247",
			icon: Users,
			color: "purple",
		},
		{
			title: "Średnia ocena",
			value: "4.8",
			icon: Star,
			color: "yellow",
		},
		{
			title: "Przychody (mies.)",
			value: "8,450 zł",
			icon: DollarSign,
			color: "green",
		},
	];

	const getStatusBadge = status => {
		const variants = {
			published: {
				className: "bg-green-600",
				label: "Opublikowany",
				icon: CheckCircle,
			},
			pending: {
				className: "bg-yellow-600",
				label: "Oczekuje",
				icon: Clock,
			},
			draft: {
				className: "bg-gray-600",
				label: "Szkic",
				icon: Edit,
			},
			rejected: {
				className: "bg-red-600",
				label: "Odrzucony",
				icon: XCircle,
			},
		};
		const config = variants[status] || variants.draft;
		const Icon = config.icon;
		return (
			<Badge className={config.className}>
				<Icon className='h-3 w-3 mr-1' />
				{config.label}
			</Badge>
		);
	};

	const formatDuration = minutes => {
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
	};

	const handleDeleteCourse = (courseId, courseName) => {
		if (
			confirm(
				`Czy na pewno chcesz usunąć kurs "${courseName}"? Ta akcja jest nieodwracalna!`,
			)
		) {
			deleteMutation.mutate(courseId, {
				onSuccess: () => toast.success("Kurs został usunięty"),
				onError: err =>
					toast.error(
						"Nie udało się usunąć kursu: " +
							(err.response?.data?.message ?? err.message),
					),
			});
		}
	};

	const handlePublishCourse = courseId => {
		submitMutation.mutate(courseId, {
			onSuccess: () => toast.success("Kurs wysłany do weryfikacji"),
			onError: err =>
				toast.error(
					"Nie udało się wysłać kursu do weryfikacji: " +
						(err.response?.data?.message ?? err.message),
				),
		});
	};

	return (
		<div className='container mx-auto p-8 space-y-8'>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold text-gray-900 flex items-center gap-3'>
						<BookOpen className='h-8 w-8' />
						Panel Autora
					</h1>
					<p className='text-gray-600 mt-1'>
						Zarządzaj swoimi kursami i śledź statystyki
					</p>
				</div>
				<Button
					className='bg-blue-600 hover:bg-blue-700'
					onClick={() => navigate("/author/courses/new")}>
					<Plus className='h-4 w-4 mr-2' />
					Utwórz nowy kurs
				</Button>
			</div>

			{/* Stats Grid */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
				{authorStats.map(stat => {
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
							<p className='text-2xl font-bold text-gray-900'>{stat.value}</p>
						</Card>
					);
				})}
			</div>

			{/* Tabs */}
			<div className='flex gap-2 border-b pb-2'>
				<Button
					variant={activeTab === "courses" ? "default" : "secondary"}
					onClick={() => setActiveTab("courses")}>
					<BookOpen className='h-4 w-4 mr-2' />
					Moje kursy
				</Button>
				<Button
					variant={activeTab === "assignments" ? "default" : "secondary"}
					onClick={() => setActiveTab("assignments")}>
					<FileText className='h-4 w-4 mr-2' />
					Zadania
				</Button>
			</div>

			{/* Courses Tab */}
			{activeTab === "courses" && (
				<div className='space-y-6'>
					{/* Pending Community Notes Alert */}
					{authorCourses.some(c => c.pendingCommunityNotes > 0) && (
						<div className='space-y-3'>
							<h3 className='text-lg font-semibold text-gray-900'>
								Noteki społeczności oczekujące na zatwierdzenie
							</h3>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								{authorCourses
									.filter(c => c.pendingCommunityNotes > 0)
									.map(course => (
										<Card
											key={course.id}
											className='p-5 border-2 border-blue-200 bg-blue-50'>
											<div className='flex items-start justify-between'>
												<div className='flex-1'>
													<div className='flex items-center gap-2 mb-2'>
														<AlertCircle className='h-5 w-5 text-blue-600' />
														<h4 className='font-semibold text-gray-900'>
															{course.title}
														</h4>
													</div>
													<p className='text-sm text-gray-600 mb-3'>
														<span className='font-semibold text-blue-600'>
															{course.pendingCommunityNotes}
														</span>{" "}
														komentarz
														{course.pendingCommunityNotes > 1 ? "y" : ""}{" "}
														oczekuje na zatwierdzenie jako notek społeczności
													</p>
													<Button
														className='bg-blue-600 hover:bg-blue-700'
														size='sm'
														onClick={() =>
															navigate(`/course/${course.id}/watch`)
														}>
														<PlayCircle className='h-4 w-4 mr-2' />
														Przejdź do kursu
													</Button>
												</div>
											</div>
										</Card>
									))}
							</div>
						</div>
					)}

					{/* Filter/Sort bar */}
					<div className='flex items-center justify-between'>
						<div className='flex gap-2'>
							<Button
								variant='outline'
								size='sm'
								className='text-green-600 border-green-600'>
								<CheckCircle className='h-4 w-4 mr-1' />
								Opublikowane (3)
							</Button>
							<Button variant='outline' size='sm'>
								<Clock className='h-4 w-4 mr-1' />
								Oczekujące (1)
							</Button>
							<Button variant='outline' size='sm'>
								<Edit className='h-4 w-4 mr-1' />
								Szkice (1)
							</Button>
						</div>
						{/* <select className='px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'>
							<option>Sortuj: Najnowsze</option>
							<option>Sortuj: Najstarsze</option>
							<option>Sortuj: Najwięcej studentów</option>
							<option>Sortuj: Najwyższa ocena</option>
						</select> */}
					</div>

					{/* Courses Grid */}
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
						{authorCourses.map(course => (
							<Card key={course.id} className='overflow-hidden'>
								<div className='flex'>
									{/* Thumbnail */}
									<div className='w-1/3 relative'>
										<img
											src={course.thumbnail}
											alt={course.title}
											className='h-full w-full object-cover'
										/>
										<div className='absolute top-2 left-2'>
											{getStatusBadge(course.status)}
										</div>
									</div>

									{/* Content */}
									<div className='flex-1 p-4'>
										<h3 className='font-semibold text-gray-900 mb-2 line-clamp-2'>
											{course.title}
										</h3>

										{/* Stats */}
										<div className='flex flex-wrap gap-3 text-sm text-gray-600 mb-3'>
											<div className='flex items-center gap-1'>
												<Users className='h-4 w-4' />
												<span>{course.students} studentów</span>
											</div>
											{course.rating > 0 && (
												<div className='flex items-center gap-1'>
													<Star className='h-4 w-4 fill-yellow-400 text-yellow-400' />
													<span>
														{course.rating.toFixed(1)} ({course.reviews})
													</span>
												</div>
											)}
											<div className='flex items-center gap-1'>
												<PlayCircle className='h-4 w-4' />
												<span>{course.lessonsCount} lekcji</span>
											</div>
											<div className='flex items-center gap-1'>
												<Clock className='h-4 w-4' />
												<span>{formatDuration(course.duration)}</span>
											</div>
										</div>

										{/* Revenue (only for published) */}
										{course.status === "published" && (
											<div className='mb-3 text-sm'>
												<span className='text-gray-600'>Przychód:</span>
												<span className='font-semibold text-green-600 ml-2'>
													{course.revenue} zł
												</span>
											</div>
										)}

										{/* Dates */}
										<div className='text-xs text-gray-500 mb-3'>
											{course.publishedAt && (
												<p>Opublikowano: {course.publishedAt}</p>
											)}
											<p>Ostatnia aktualizacja: {course.lastUpdated}</p>
										</div>

										{/* Actions */}
										<div className='flex gap-2'>
											<Button
												size='sm'
												variant='secondary'
												onClick={() =>
													navigate(`/author/courses/${course.id}/preview`)
												}>
												<Eye className='h-3 w-3 mr-1' />
												Podgląd
											</Button>
											<Button
												size='sm'
												variant='secondary'
												onClick={() =>
													navigate(`/author/courses/${course.id}/edit`)
												}>
												<Edit className='h-3 w-3 mr-1' />
												Edytuj
											</Button>
											{course.status === "draft" && (
												<Button
													size='sm'
													className='bg-blue-600 hover:bg-blue-700'
													onClick={() => handlePublishCourse(course.id)}>
													<CheckCircle className='h-3 w-3 mr-1' />
													Wyślij do weryfikacji
												</Button>
											)}
											<Button
												size='sm'
												variant='destructive'
												onClick={() =>
													handleDeleteCourse(course.id, course.title)
												}>
												<Trash2 className='h-3 w-3' />
											</Button>
										</div>
									</div>
								</div>
							</Card>
						))}
					</div>

					{/* Empty state dla szkiców */}
					{authorCourses.filter(c => c.status === "draft").length === 0 && (
						<Card className='p-12 text-center border-dashed'>
							<BookOpen className='h-16 w-16 text-gray-400 mx-auto mb-4' />
							<h3 className='text-xl font-semibold text-gray-900 mb-2'>
								Brak szkiców
							</h3>
							<p className='text-gray-600 mb-6'>
								Wszystkie Twoje kursy są opublikowane lub w trakcie weryfikacji
							</p>
							<Button
								className='bg-blue-600 hover:bg-blue-700'
								onClick={() => navigate("/author/courses/new")}>
								<Plus className='h-4 w-4 mr-2' />
								Utwórz nowy kurs
							</Button>
						</Card>
					)}
				</div>
			)}

			{/* Assignments Tab */}
			{activeTab === "assignments" && (
				<div className='space-y-6'>
					{[1, 2].map(courseId => {
						const courseAssignments = getAssignmentsByCourseId(courseId);
						if (!courseAssignments.length) return null;
						return (
							<Card key={courseId} className='p-5'>
								<h3 className='font-semibold text-gray-800 mb-4'>
									Kurs #{courseId}
								</h3>
								<div className='space-y-8'>
									{courseAssignments.map(lesson => (
										<AssignmentReview
											key={lesson.id}
											lesson={lesson}
											courseId={courseId}
										/>
									))}
								</div>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
