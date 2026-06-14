import { useMemo } from "react";

const BADGES = [
	{
		id: "first_lesson",
		icon: "🎯",
		label: "Pierwszy krok",
		description: "Ukończ pierwszą lekcję",
		check: ({ completedLessons }) => completedLessons >= 1,
	},
	{
		id: "ten_lessons",
		icon: "📚",
		label: "Czytelnik",
		description: "Ukończ 10 lekcji",
		check: ({ completedLessons }) => completedLessons >= 10,
	},
	{
		id: "first_quiz",
		icon: "🧠",
		label: "Quizmaster",
		description: "Zalicz pierwszy quiz",
		check: ({ completedQuizzes }) => completedQuizzes >= 1,
	},
	{
		id: "first_course",
		icon: "🏆",
		label: "Kursant",
		description: "Ukończ pierwszy kurs w 100%",
		check: ({ completedCourses }) => completedCourses >= 1,
	},
	{
		id: "three_courses",
		icon: "🎓",
		label: "Student",
		description: "Ukończ 3 kursy",
		check: ({ completedCourses }) => completedCourses >= 3,
	},
	{
		id: "multi_category",
		icon: "🌍",
		label: "Wszechstronny",
		description: "Ucz się w 3 różnych kategoriach",
		check: ({ categories }) => categories >= 3,
	},
	{
		id: "streak",
		icon: "🔥",
		label: "Na fali",
		description: "Masz 5+ kursów w trakcie",
		check: ({ inProgressCourses }) => inProgressCourses >= 5,
	},
	{
		id: "half_way",
		icon: "⚡",
		label: "W połowie drogi",
		description: "Osiągnij 50% postępu w 3 kursach",
		check: ({ halfwayCourses }) => halfwayCourses >= 3,
	},
];

const LEVELS = [
	{ level: 1, label: "Nowicjusz",  minXP: 0,    color: "bg-gray-400" },
	{ level: 2, label: "Uczeń",      minXP: 100,  color: "bg-green-500" },
	{ level: 3, label: "Adept",      minXP: 300,  color: "bg-blue-500" },
	{ level: 4, label: "Praktykant", minXP: 600,  color: "bg-purple-500" },
	{ level: 5, label: "Ekspert",    minXP: 1000, color: "bg-yellow-500" },
	{ level: 6, label: "Mistrz",     minXP: 1500, color: "bg-orange-500" },
	{ level: 7, label: "Legenda",    minXP: 2500, color: "bg-red-500" },
];

function getLevelInfo(xp) {
	let current = LEVELS[0];
	let next = LEVELS[1];

	for (let i = LEVELS.length - 1; i >= 0; i--) {
		if (xp >= LEVELS[i].minXP) {
			current = LEVELS[i];
			next = LEVELS[i + 1] ?? null;
			break;
		}
	}

	const progressToNext = next
		? Math.round(((xp - current.minXP) / (next.minXP - current.minXP)) * 100)
		: 100;

	return { current, next, progressToNext };
}

export function useGamificationStats(courses, courseProgress) {
	return useMemo(() => {
		const completedLessons = Object.values(courseProgress).reduce(
			(sum, c) => sum + (c.completedLessons?.length ?? 0),
			0
		);

		const completedQuizzes = Object.values(courseProgress).filter(
			c => c.quizCompleted
		).length;

		const completedCourses = courses.filter(c => c.progress === 100).length;
		const inProgressCourses = courses.filter(c => c.progress > 0 && c.progress < 100).length;
		const halfwayCourses = courses.filter(c => c.progress >= 50).length;
		const categories = new Set(
			courses.filter(c => c.progress > 0).map(c => c.category)
		).size;

		const xp = completedLessons * 10 + completedQuizzes * 50 + completedCourses * 200;

		const stats = { completedLessons, completedQuizzes, completedCourses, inProgressCourses, halfwayCourses, categories, xp };

		const unlockedBadges = BADGES.filter(b => b.check(stats));
		const lockedBadges = BADGES.filter(b => !b.check(stats));
		const levelInfo = getLevelInfo(xp);

		return { stats, unlockedBadges, lockedBadges, levelInfo };
	}, [courses, courseProgress]);
}
