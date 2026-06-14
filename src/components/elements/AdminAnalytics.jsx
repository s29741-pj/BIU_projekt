import {
	AreaChart,
	Area,
	BarChart,
	Bar,
	PieChart,
	Pie,
	Cell,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { TrendingUp, Users, BookOpen, Award } from "lucide-react";

// ─── Dane mockowe ─────────────────────────────────────────────────────────────

const revenueData = [
	{ month: "Sty", przychód: 28400, użytkownicy: 320 },
	{ month: "Lut", przychód: 31200, użytkownicy: 410 },
	{ month: "Mar", przychód: 29800, użytkownicy: 380 },
	{ month: "Kwi", przychód: 35600, użytkownicy: 490 },
	{ month: "Maj", przychód: 38900, użytkownicy: 520 },
	{ month: "Cze", przychód: 42350, użytkownicy: 610 },
];

const categoryData = [
	{ name: "Frontend",          kursy: 18, studenci: 8420 },
	{ name: "Backend",           kursy: 12, studenci: 5230 },
	{ name: "Bazy danych",       kursy: 8,  studenci: 3140 },
	{ name: "Cyberbezpieczeństwo", kursy: 6, studenci: 2890 },
	{ name: "DevOps",            kursy: 3,  studenci: 980 },
];

const completionData = [
	{ name: "Ukończone",     value: 34, color: "#22c55e" },
	{ name: "W trakcie",     value: 48, color: "#3b82f6" },
	{ name: "Nierozpoczęte", value: 18, color: "#e5e7eb" },
];

const engagementData = [
	{ day: "Pon", lekcje: 142 },
	{ day: "Wt",  lekcje: 198 },
	{ day: "Śr",  lekcje: 231 },
	{ day: "Czw", lekcje: 187 },
	{ day: "Pt",  lekcje: 165 },
	{ day: "Sob", lekcje: 89 },
	{ day: "Nd",  lekcje: 74 },
];

// ─── Karta metryki ─────────────────────────────────────────────────────────────

function MetricCard({ icon: Icon, label, value, change, color }) {
	const isPositive = change?.startsWith("+");
	return (
		<Card className="p-5">
			<div className="flex items-center justify-between mb-3">
				<div className={`p-2.5 rounded-lg ${color}`}>
					<Icon className="h-5 w-5 text-white" />
				</div>
				{change && (
					<span className={`text-xs font-semibold ${isPositive ? "text-green-600" : "text-red-500"}`}>
						{change}
					</span>
				)}
			</div>
			<p className="text-2xl font-bold text-gray-900">{value}</p>
			<p className="text-sm text-gray-500 mt-0.5">{label}</p>
		</Card>
	);
}

// ─── Tooltip ─────────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-sm">
			{label && <p className="font-medium text-gray-700 mb-1">{label}</p>}
			{payload.map((p, i) => (
				<p key={i} style={{ color: p.color }}>
					{p.name}: <span className="font-semibold">{p.value.toLocaleString("pl-PL")}</span>
					{p.name === "przychód" ? " zł" : ""}
				</p>
			))}
		</div>
	);
}

// ─── Główny komponent ─────────────────────────────────────────────────────────

export function AdminAnalytics() {
	return (
		<div className="space-y-6">

			{/* KPI */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				<MetricCard icon={Users}    label="Użytkownicy łącznie" value="2 543"    change="+12%" color="bg-blue-500" />
				<MetricCard icon={BookOpen} label="Aktywne kursy"       value="47"       change="+3"   color="bg-purple-500" />
				<MetricCard icon={TrendingUp} label="Przychód (mies.)"  value="42 350 zł" change="+18%" color="bg-green-500" />
				<MetricCard icon={Award}    label="Ukończenia"          value="1 247"    change="+8%"  color="bg-orange-500" />
			</div>

			{/* Przychód + użytkownicy w czasie */}
			<Card className="p-5">
				<h3 className="text-sm font-semibold text-gray-700 mb-4">
					Przychód i nowi użytkownicy (ostatnie 6 miesięcy)
				</h3>
				<ResponsiveContainer width="100%" height={240}>
					<AreaChart data={revenueData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
						<defs>
							<linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15} />
								<stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
							</linearGradient>
							<linearGradient id="gradUsers" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.15} />
								<stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
							</linearGradient>
						</defs>
						<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
						<XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
						<YAxis yAxisId="left"  tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
						<YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
						<Tooltip content={<ChartTooltip />} />
						<Legend wrapperStyle={{ fontSize: 12 }} />
						<Area yAxisId="left"  type="monotone" dataKey="przychód"    stroke="#3b82f6" fill="url(#gradRevenue)" strokeWidth={2} name="przychód" />
						<Area yAxisId="right" type="monotone" dataKey="użytkownicy" stroke="#8b5cf6" fill="url(#gradUsers)"   strokeWidth={2} name="użytkownicy" />
					</AreaChart>
				</ResponsiveContainer>
			</Card>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

				{/* Kursy i studenci per kategoria */}
				<Card className="p-5">
					<h3 className="text-sm font-semibold text-gray-700 mb-4">
						Studenci per kategoria
					</h3>
					<ResponsiveContainer width="100%" height={220}>
						<BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
							<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
							<XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
							<YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
							<Tooltip content={<ChartTooltip />} />
							<Bar dataKey="studenci" fill="#3b82f6" radius={[0, 4, 4, 0]} name="studenci" />
						</BarChart>
					</ResponsiveContainer>
				</Card>

				{/* Ukończenia — pie chart */}
				<Card className="p-5">
					<h3 className="text-sm font-semibold text-gray-700 mb-4">
						Status kursów użytkowników
					</h3>
					<div className="flex items-center gap-6">
						<ResponsiveContainer width="100%" height={220}>
							<PieChart>
								<Pie
									data={completionData}
									cx="50%"
									cy="50%"
									innerRadius={60}
									outerRadius={90}
									paddingAngle={3}
									dataKey="value"
								>
									{completionData.map((entry, i) => (
										<Cell key={i} fill={entry.color} />
									))}
								</Pie>
								<Tooltip formatter={(value) => [`${value}%`, ""]} />
							</PieChart>
						</ResponsiveContainer>
						<div className="flex flex-col gap-3 min-w-[120px]">
							{completionData.map(item => (
								<div key={item.name} className="flex items-center gap-2">
									<div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
									<div>
										<p className="text-xs text-gray-500">{item.name}</p>
										<p className="text-sm font-semibold text-gray-800">{item.value}%</p>
									</div>
								</div>
							))}
						</div>
					</div>
				</Card>

			</div>

			{/* Aktywność dzienna */}
			<Card className="p-5">
				<h3 className="text-sm font-semibold text-gray-700 mb-4">
					Ukończone lekcje w tym tygodniu
				</h3>
				<ResponsiveContainer width="100%" height={180}>
					<BarChart data={engagementData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
						<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
						<XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
						<YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
						<Tooltip content={<ChartTooltip />} />
						<Bar dataKey="lekcje" fill="#22c55e" radius={[4, 4, 0, 0]} name="lekcje" />
					</BarChart>
				</ResponsiveContainer>
			</Card>

		</div>
	);
}