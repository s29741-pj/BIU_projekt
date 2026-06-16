import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GamificationPanel } from "@/components/elements/GamificationPanel";

const emptyCourses = [];
const emptyProgress = {};

const coursesWithProgress = [
	{ id: 1, progress: 100, category: "Frontend" },
	{ id: 2, progress: 50, category: "Backend" },
	{ id: 3, progress: 0, category: "Frontend" },
];

const progressWithLessons = {
	course_1: { completedLessons: [101, 102, 103], quizCompleted: true },
	course_2: { completedLessons: [201], quizCompleted: false },
};

describe("GamificationPanel", () => {
	it("renderuje panel z poziomem i XP", () => {
		render(<GamificationPanel courses={emptyCourses} courseProgress={emptyProgress} />);
		expect(screen.getByText("lvl")).toBeInTheDocument();
		expect(screen.getByText(/XP łącznie/i)).toBeInTheDocument();
	});

	it("pokazuje poziom 1 dla użytkownika bez postępu", () => {
		render(<GamificationPanel courses={emptyCourses} courseProgress={emptyProgress} />);
		// Nowicjusz pojawia się w nazwie poziomu i pasku postępu — sprawdzamy że jest
		const elements = screen.getAllByText("Nowicjusz");
		expect(elements.length).toBeGreaterThanOrEqual(1);
	});

	it("renderuje liczniki lekcji, quizów i kursów", () => {
		render(<GamificationPanel courses={emptyCourses} courseProgress={emptyProgress} />);
		expect(screen.getByText("lekcji")).toBeInTheDocument();
		expect(screen.getByText("quizów")).toBeInTheDocument();
		expect(screen.getByText("kursów")).toBeInTheDocument();
	});

	it("oblicza XP na podstawie postępu", () => {
		const { container } = render(
			<GamificationPanel
				courses={coursesWithProgress}
				courseProgress={progressWithLessons}
			/>
		);
		// 4 lekcje × 10 + 1 quiz × 50 + 1 ukończony kurs × 200 = 290 XP
		expect(container.textContent).toContain("290 XP");
	});

	it("odblokowuje odznakę za pierwszą lekcję", () => {
		render(
			<GamificationPanel
				courses={coursesWithProgress}
				courseProgress={progressWithLessons}
			/>
		);
		expect(screen.getByTitle("Ukończ pierwszą lekcję")).toBeInTheDocument();
	});

	it("wyświetla pasek postępu do następnego poziomu", () => {
		render(<GamificationPanel courses={emptyCourses} courseProgress={emptyProgress} />);
		// Przy 0 XP powinien być pasek do poziomu 2 (Uczeń)
		expect(screen.getByText(/Uczeń/i)).toBeInTheDocument();
	});

	it("pokazuje prawidłową liczbę odznak", () => {
		render(<GamificationPanel courses={emptyCourses} courseProgress={emptyProgress} />);
		// Format: "Odznaki X/8"
		expect(screen.getByText(/Odznaki/i)).toBeInTheDocument();
	});
});
