import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useGamificationStats } from "@/hooks/useGamificationStats";

const noProgress = {};

const someProgress = {
	course_1: { completedLessons: [101, 102], quizCompleted: true },
	course_2: { completedLessons: [201], quizCompleted: false },
};

const courses = [
	{ id: 1, progress: 100, category: "Frontend" },
	{ id: 2, progress: 50,  category: "Backend" },
	{ id: 3, progress: 0,   category: "Frontend" },
];

describe("useGamificationStats", () => {
	it("zwraca zerowe statystyki dla pustego postępu", () => {
		const { result } = renderHook(() =>
			useGamificationStats([], noProgress)
		);
		expect(result.current.stats.completedLessons).toBe(0);
		expect(result.current.stats.completedQuizzes).toBe(0);
		expect(result.current.stats.xp).toBe(0);
	});

	it("liczy ukończone lekcje ze wszystkich kursów", () => {
		const { result } = renderHook(() =>
			useGamificationStats(courses, someProgress)
		);
		// course_1: 2 lekcje, course_2: 1 lekcja
		expect(result.current.stats.completedLessons).toBe(3);
	});

	it("liczy ukończone quizy", () => {
		const { result } = renderHook(() =>
			useGamificationStats(courses, someProgress)
		);
		// Tylko course_1 ma quizCompleted: true
		expect(result.current.stats.completedQuizzes).toBe(1);
	});

	it("oblicza XP: lekcje×10 + quizy×50 + kursy×200", () => {
		const { result } = renderHook(() =>
			useGamificationStats(courses, someProgress)
		);
		// 3×10 + 1×50 + 1×200 = 280
		expect(result.current.stats.xp).toBe(280);
	});

	it("zwraca poziom 1 dla 0 XP", () => {
		const { result } = renderHook(() =>
			useGamificationStats([], noProgress)
		);
		expect(result.current.levelInfo.current.level).toBe(1);
		expect(result.current.levelInfo.current.label).toBe("Nowicjusz");
	});

	it("awansuje na poziom 2 po 100 XP", () => {
		const progress = {
			course_1: { completedLessons: Array.from({ length: 10 }, (_, i) => i + 1), quizCompleted: false },
		};
		const { result } = renderHook(() =>
			useGamificationStats([], progress)
		);
		// 10×10 = 100 XP → poziom 2
		expect(result.current.levelInfo.current.level).toBe(2);
	});

	it("odblokowuje odznakę za pierwszą lekcję", () => {
		const { result } = renderHook(() =>
			useGamificationStats(courses, someProgress)
		);
		const unlocked = result.current.unlockedBadges.map(b => b.id);
		expect(unlocked).toContain("first_lesson");
	});

	it("nie odblokowuje odznak bez postępu", () => {
		const { result } = renderHook(() =>
			useGamificationStats([], noProgress)
		);
		expect(result.current.unlockedBadges).toHaveLength(0);
	});

	it("zlicza kategorie kursów w trakcie", () => {
		const { result } = renderHook(() =>
			useGamificationStats(courses, someProgress)
		);
		// course_1 (Frontend, 100%) i course_2 (Backend, 50%) są w trakcie lub ukończone
		expect(result.current.stats.categories).toBeGreaterThan(0);
	});
});
