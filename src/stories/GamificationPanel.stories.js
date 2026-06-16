import { GamificationPanel } from "@/components/elements/GamificationPanel";

export default {
	title: "Elements/GamificationPanel",
	component: GamificationPanel,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component: "Panel gamifikacji na Dashboard — poziomy, XP, odznaki. Dane obliczane z courseProgress.",
			},
		},
	},
};

export const BezPostepu = {
	name: "Nowy użytkownik (0 XP)",
	args: {
		courses: [],
		courseProgress: {},
	},
};

export const PoczatekNauki = {
	name: "Początek nauki (kilka lekcji)",
	args: {
		courses: [
			{ id: 1, progress: 20, category: "Frontend" },
			{ id: 2, progress: 0,  category: "Backend" },
		],
		courseProgress: {
			course_1: { completedLessons: [101, 102], quizCompleted: false },
		},
	},
};

export const AktywnyStudent = {
	name: "Aktywny student (poziom 3)",
	args: {
		courses: [
			{ id: 1, progress: 100, category: "Frontend" },
			{ id: 2, progress: 65,  category: "Backend" },
			{ id: 3, progress: 40,  category: "Bazy danych" },
		],
		courseProgress: {
			course_1: { completedLessons: [101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120], quizCompleted: true },
			course_2: { completedLessons: [201,202,203,204,205,206,207,208], quizCompleted: false },
			course_3: { completedLessons: [301,302,303,304], quizCompleted: false },
		},
	},
};

export const Ekspert = {
	name: "Ekspert (poziom 5+)",
	args: {
		courses: [
			{ id: 1, progress: 100, category: "Frontend" },
			{ id: 2, progress: 100, category: "Backend" },
			{ id: 3, progress: 100, category: "Bazy danych" },
			{ id: 4, progress: 80,  category: "DevOps" },
			{ id: 5, progress: 60,  category: "Cyberbezpieczeństwo" },
		],
		courseProgress: {
			course_1: { completedLessons: Array.from({length: 30}, (_, i) => 100 + i), quizCompleted: true },
			course_2: { completedLessons: Array.from({length: 25}, (_, i) => 200 + i), quizCompleted: true },
			course_3: { completedLessons: Array.from({length: 20}, (_, i) => 300 + i), quizCompleted: true },
			course_4: { completedLessons: Array.from({length: 15}, (_, i) => 400 + i), quizCompleted: true },
			course_5: { completedLessons: Array.from({length: 10}, (_, i) => 500 + i), quizCompleted: false },
		},
	},
};
