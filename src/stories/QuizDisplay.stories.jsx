import { QuizDisplay } from "@/components/elements/QuizDisplay";

const noop = () => {};

export default {
	title: "Elements/QuizDisplay",
	component: QuizDisplay,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Komponent quizu z licznikiem czasu. Automatycznie sprawdza quiz po upływie czasu.",
			},
		},
	},
};

const sampleLesson = {
	id: 105,
	type: "quiz",
	title: "Quiz — Podstawy JavaScript",
	passingScore: 70,
	timeLimitSeconds: 120,
	questions: [
		{
			id: 0,
			question: "Co to jest closure w JavaScript?",
			options: [
				"Niemożliwość wywołania funkcji",
				"Funkcja mająca dostęp do zmiennych z zewnętrznego zakresu",
				"Typ błędu JavaScript",
				"Słowo kluczowe",
			],
			correctAnswer: 1,
		},
		{
			id: 1,
			question: "Jaka jest różnica między var a let?",
			options: [
				"Brak różnicy",
				"let ma blokowy zakres widoczności",
				"var jest szybszy",
				"let nie działa w pętlach",
			],
			correctAnswer: 1,
		},
		{
			id: 2,
			question: "Co zwraca typeof null?",
			options: ["null", "undefined", "object", "boolean"],
			correctAnswer: 2,
		},
	],
};

export const Domyslny = {
	name: "Quiz (2 minuty)",
	args: {
		lesson: sampleLesson,
		onComplete: noop,
	},
};

export const KrotkilLimit = {
	name: "Krótki limit czasu (30s)",
	args: {
		lesson: { ...sampleLesson, timeLimitSeconds: 30 },
		onComplete: noop,
	},
};

export const JednoPytanie = {
	name: "Jedno pytanie",
	args: {
		lesson: {
			...sampleLesson,
			questions: [sampleLesson.questions[0]],
		},
		onComplete: noop,
	},
};
