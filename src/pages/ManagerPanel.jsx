import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocalStorage } from "@/hooks";
import {
	Building2,
	Users,
	BookOpen,
	TrendingUp,
	Plus,
	Trash2,
	Mail,
	Shield,
} from "lucide-react";
import { toast } from "sonner";

const INITIAL_MEMBERS = [
	{ id: 1, name: "Anna Nowak", email: "anna@firma.pl", role: "student", department: "IT", enrolled: 3 },
	{ id: 2, name: "Piotr Kowalski", email: "piotr@firma.pl", role: "student", department: "HR", enrolled: 1 },
	{ id: 3, name: "Maria Wiśniewska", email: "maria@firma.pl", role: "instructor", department: "IT", enrolled: 5 },
	{ id: 4, name: "Tomasz Zieliński", email: "tomasz@firma.pl", role: "student", department: "Marketing", enrolled: 2 },
];

const DEPT_COLORS = {
	IT: "bg-blue-100 text-blue-800",
	HR: "bg-green-100 text-green-800",
	Marketing: "bg-purple-100 text-purple-800",
	Finance: "bg-yellow-100 text-yellow-800",
};

export function ManagerPanel() {
	const [members, setMembers] = useLocalStorage("org_members", INITIAL_MEMBERS);
	const [activeTab, setActiveTab] = useState("overview");
	const [inviteEmail, setInviteEmail] = useState("");
	const [inviteDept, setInviteDept] = useState("IT");

	const stats = {
		total: members.length,
		active: members.filter(m => m.enrolled > 0).length,
		instructors: members.filter(m => m.role === "instructor").length,
		avgCourses: members.length
			? (members.reduce((s, m) => s + m.enrolled, 0) / members.length).toFixed(1)
			: 0,
	};

	const handleInvite = () => {
		if (!inviteEmail.includes("@")) {
			toast.error("Podaj prawidłowy adres e-mail");
			return;
		}
		const newMember = {
			id: Date.now(),
			name: inviteEmail.split("@")[0],
			email: inviteEmail,
			role: "student",
			department: inviteDept,
			enrolled: 0,
		};
		setMembers(prev => [...prev, newMember]);
		setInviteEmail("");
		toast.success(`Zaproszenie wysłano na ${inviteEmail}`);
	};

	const handleRemove = (id, name) => {
		setMembers(prev => prev.filter(m => m.id !== id));
		toast.success(`Usunięto ${name} z organizacji`);
	};

	const handleRoleChange = (id, newRole) => {
		setMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m));
		toast.success("Rola zaktualizowana");
	};

	return (
		<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div className="flex items-center gap-3 mb-8">
				<div className="p-2.5 rounded-lg bg-indigo-100">
					<Building2 className="h-6 w-6 text-indigo-600" />
				</div>
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Panel menedżera organizacji</h1>
					<p className="text-sm text-gray-500">Zarządzaj członkami i kursami organizacji</p>
				</div>
			</div>

			{/* Zakładki */}
			<div className="flex gap-1 mb-6 border-b border-gray-200">
				{[["overview", "Przegląd"], ["members", "Członkowie"], ["licenses", "Licencje"]].map(([id, label]) => (
					<button
						key={id}
						onClick={() => setActiveTab(id)}
						className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
							activeTab === id
								? "border-indigo-600 text-indigo-600"
								: "border-transparent text-gray-500 hover:text-gray-700"
						}`}>
						{label}
					</button>
				))}
			</div>

			{/* Przegląd */}
			{activeTab === "overview" && (
				<div className="space-y-6">
					<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
						{[
							{ icon: Users, label: "Członkowie", value: stats.total, color: "bg-blue-500" },
							{ icon: TrendingUp, label: "Aktywni", value: stats.active, color: "bg-green-500" },
							{ icon: Shield, label: "Instruktorzy", value: stats.instructors, color: "bg-purple-500" },
							{ icon: BookOpen, label: "Śr. kursów", value: stats.avgCourses, color: "bg-orange-500" },
						].map(({ icon: Icon, label, value, color }) => (
							<Card key={label} className="p-5">
								<div className={`p-2.5 rounded-lg ${color} w-fit mb-3`}>
									<Icon className="h-5 w-5 text-white" />
								</div>
								<p className="text-2xl font-bold text-gray-900">{value}</p>
								<p className="text-sm text-gray-500">{label}</p>
							</Card>
						))}
					</div>

					<Card className="p-5">
						<h3 className="font-semibold text-gray-800 mb-4">Aktywność wg departamentu</h3>
						<div className="space-y-3">
							{Object.entries(
								members.reduce((acc, m) => {
									acc[m.department] = (acc[m.department] ?? 0) + 1;
									return acc;
								}, {})
							).map(([dept, count]) => (
								<div key={dept} className="flex items-center justify-between">
									<span className={`text-xs font-medium px-2.5 py-1 rounded-full ${DEPT_COLORS[dept] ?? "bg-gray-100 text-gray-700"}`}>
										{dept}
									</span>
									<div className="flex items-center gap-3 flex-1 mx-4">
										<div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
											<div
												className="h-full bg-indigo-500 rounded-full"
												style={{ width: `${(count / members.length) * 100}%` }}
											/>
										</div>
										<span className="text-sm text-gray-600 min-w-[30px] text-right">{count}</span>
									</div>
								</div>
							))}
						</div>
					</Card>
				</div>
			)}

			{/* Członkowie */}
			{activeTab === "members" && (
				<div className="space-y-4">
					{/* Zaproszenie */}
					<Card className="p-4">
						<h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
							<Mail className="h-4 w-4" /> Zaproś nowego członka
						</h3>
						<div className="flex gap-2">
							<input
								type="email"
								value={inviteEmail}
								onChange={e => setInviteEmail(e.target.value)}
								placeholder="email@firma.pl"
								className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
								onKeyDown={e => e.key === "Enter" && handleInvite()}
							/>
							<select
								value={inviteDept}
								onChange={e => setInviteDept(e.target.value)}
								className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none">
								{Object.keys(DEPT_COLORS).map(d => <option key={d}>{d}</option>)}
							</select>
							<Button onClick={handleInvite} className="bg-indigo-600 hover:bg-indigo-700 gap-1">
								<Plus className="h-4 w-4" /> Zaproś
							</Button>
						</div>
					</Card>

					{/* Lista */}
					<Card className="overflow-hidden">
						<table className="w-full text-sm">
							<thead className="bg-gray-50 border-b">
								<tr>
									{["Imię i nazwisko", "Departament", "Rola", "Kursy", ""].map(h => (
										<th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{members.map(member => (
									<tr key={member.id} className="border-b last:border-0 hover:bg-gray-50">
										<td className="px-4 py-3">
											<div>
												<p className="font-medium text-gray-900">{member.name}</p>
												<p className="text-xs text-gray-500">{member.email}</p>
											</div>
										</td>
										<td className="px-4 py-3">
											<span className={`text-xs px-2 py-1 rounded-full font-medium ${DEPT_COLORS[member.department] ?? "bg-gray-100 text-gray-600"}`}>
												{member.department}
											</span>
										</td>
										<td className="px-4 py-3">
											<select
												value={member.role}
												onChange={e => handleRoleChange(member.id, e.target.value)}
												className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500">
												<option value="student">Student</option>
												<option value="instructor">Instruktor</option>
											</select>
										</td>
										<td className="px-4 py-3">
											<Badge variant="secondary" className="bg-gray-100">
												{member.enrolled}
											</Badge>
										</td>
										<td className="px-4 py-3">
											<button
												onClick={() => handleRemove(member.id, member.name)}
												className="text-red-400 hover:text-red-600 transition-colors">
												<Trash2 className="h-4 w-4" />
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</Card>
				</div>
			)}

			{/* Licencje */}
			{activeTab === "licenses" && (
				<div className="space-y-4">
					<Card className="p-5">
						<h3 className="font-semibold text-gray-800 mb-4">Aktywne licencje kursów</h3>
						<div className="space-y-3">
							{[
								{ title: "JavaScript Mastery Pack", seats: 10, used: 7, expires: "2025-12-31" },
								{ title: "React Professional Bundle", seats: 5, used: 3, expires: "2025-06-30" },
								{ title: "Cyberbezpieczeństwo Enterprise", seats: 20, used: 4, expires: "2026-01-15" },
							].map(license => (
								<div key={license.title} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
									<div className="flex-1">
										<p className="font-medium text-gray-900 text-sm">{license.title}</p>
										<p className="text-xs text-gray-500">Wygasa: {license.expires}</p>
									</div>
									<div className="text-right">
										<p className="text-sm font-semibold text-gray-900">{license.used}/{license.seats}</p>
										<p className="text-xs text-gray-500">miejsc</p>
									</div>
									<div className="w-24">
										<div className="h-2 bg-gray-200 rounded-full overflow-hidden">
											<div
												className="h-full bg-indigo-500 rounded-full"
												style={{ width: `${(license.used / license.seats) * 100}%` }}
											/>
										</div>
									</div>
								</div>
							))}
						</div>
						<Button variant="outline" className="mt-4 gap-2">
							<Plus className="h-4 w-4" /> Zakup nowe licencje
						</Button>
					</Card>
				</div>
			)}
		</div>
	);
}
