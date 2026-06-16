export const lessonsByCourse = {
	1: [
		{
			id: 101,
			courseId: 1,
			type: "video",
			title: "Zmienne i typy danych",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 18,
			order: 1,
			completed: true,
		},
		{
			id: 102,
			courseId: 1,
			type: "video",
			title: "Funkcje i zakresy",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 22,
			order: 2,
			completed: true,
		},
		{
			id: 103,
			courseId: 1,
			type: "text",
			title: "Asynchroniczność - Promises i async/await",
			content:
				"# Promises i async/await\n\nPromises to fundamentalny koncept w JavaScript pozwalający na obsługę operacji asynchronicznych.\n\n## Promise\n```js\nconst p = new Promise((resolve, reject) => {\n  setTimeout(() => resolve('gotowe!'), 1000);\n});\n```\n\n## async/await\n```js\nasync function fetchData() {\n  const data = await fetch('/api/data');\n  return data.json();\n}\n```",
			order: 3,
			completed: false,
		},
		{
			id: 104,
			courseId: 1,
			type: "video",
			title: "DOM Manipulation",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 25,
			order: 4,
			completed: false,
		},
		{
			id: 105,
			courseId: 1,
			type: "quiz",
			title: "Quiz - Zmienne i Funkcje",
			questions: [
				{
					id: 0,
					question: "Co to jest closure?",
					options: [
						"Niemożliwość funkcji",
						"Funkcja mająca dostęp do zmiennych zewnętrznego zakresu",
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
			],
			passingScore: 70,
			order: 5,
		},
		{
			id: 106,
			courseId: 1,
			type: "codelab",
			title: "Laboratorium: Funkcje tablicowe",
			language: "javascript",
			content: `Zaimplementuj trzy funkcje do pracy z tablicami:

1. sumArray(arr) — zwraca sumę wszystkich liczb w tablicy
2. filterEven(arr) — zwraca nową tablicę zawierającą tylko liczby parzyste
3. doubleValues(arr) — zwraca nową tablicę z podwojonymi wartościami`,
			examples: [
				{ input: "sumArray([1, 2, 3, 4])", output: "10" },
				{ input: "filterEven([1, 2, 3, 4, 5, 6])", output: "[2, 4, 6]" },
				{ input: "doubleValues([1, 2, 3])", output: "[2, 4, 6]" },
			],
			hint: "Użyj metod tablicowych: reduce(), filter() i map(). Liczba parzysta to taka, dla której n % 2 === 0.",
			starterCode: `function sumArray(arr) {
  // Twój kod tutaj
}

function filterEven(arr) {
  // Twój kod tutaj
}

function doubleValues(arr) {
  // Twój kod tutaj
}`,
			tests: [
				{
					description: "sumArray zwraca sumę elementów",
					call: "sumArray([1, 2, 3, 4])",
					expected: 10,
				},
				{
					description: "sumArray działa z pustą tablicą",
					call: "sumArray([])",
					expected: 0,
				},
				{
					description: "sumArray działa z liczbami ujemnymi",
					call: "sumArray([-1, -2, 3])",
					expected: 0,
				},
				{
					description: "filterEven zwraca parzyste",
					call: "filterEven([1, 2, 3, 4, 5, 6])",
					expected: [2, 4, 6],
				},
				{
					description: "filterEven działa bez parzystych",
					call: "filterEven([1, 3, 5])",
					expected: [],
				},
				{
					description: "doubleValues podwaja wartości",
					call: "doubleValues([1, 2, 3])",
					expected: [2, 4, 6],
				},
				{
					description: "doubleValues nie modyfikuje oryginału",
					call: "(() => { const a = [1,2,3]; doubleValues(a); return a; })()",
					expected: [1, 2, 3],
				},
			],
			order: 6,
		},
	],
	2: [
		{
			id: 201,
			courseId: 2,
			type: "video",
			title: "Wprowadzenie do React i JSX",
			content: "https://www.youtube.com/embed/w7ejDZ8SWv8",
			duration: 20,
			order: 1,
			completed: true,
		},
		{
			id: 202,
			courseId: 2,
			type: "video",
			title: "Komponenty i Props",
			content: "https://www.youtube.com/embed/w7ejDZ8SWv8",
			duration: 24,
			order: 2,
			completed: true,
		},
		{
			id: 203,
			courseId: 2,
			type: "text",
			title: "React Hooks - useState i useEffect",
			content:
				"# React Hooks\n\nHooks pozwalają na korzystanie ze stanu i innych funkcji React w komponentach funkcyjnych.\n\n## useState\n```jsx\nconst [count, setCount] = useState(0);\n```\n\n## useEffect\n```jsx\nuseEffect(() => {\n  document.title = `Kliknięto ${count} razy`;\n}, [count]);\n```",
			order: 3,
			completed: false,
		},
		{
			id: 204,
			courseId: 2,
			type: "video",
			title: "Context API i State Management",
			content: "https://www.youtube.com/embed/w7ejDZ8SWv8",
			duration: 28,
			order: 4,
			completed: false,
		},
		{
			id: 205,
			courseId: 2,
			type: "quiz",
			title: "Quiz - Komponenty React",
			questions: [
				{
					id: 0,
					question: "Jaka jest różnica między props a state?",
					options: [
						"Żadna, są tożsame",
						"Props są read-only, state można mutować",
						"State nie zmienia się po wyrenderowaniu",
						"Props to funkcje, state to obiekty",
					],
					correctAnswer: 1,
				},
				{
					id: 1,
					question: "Do czego służy Hook useEffect?",
					options: [
						"Do stylizacji komponentów",
						"Do obsługi efektów ubocznych",
						"Do renderowania listy",
						"Do walidacji formularzy",
					],
					correctAnswer: 1,
				},
			],
			passingScore: 70,
			order: 5,
		},
	],
	3: [
		{
			id: 301,
			courseId: 3,
			type: "video",
			title: "Środowisko Python i pierwsza linijka kodu",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 15,
			order: 1,
			completed: true,
		},
		{
			id: 302,
			courseId: 3,
			type: "text",
			title: "Typy danych i zmienne",
			content:
				"# Typy danych w Pythonie\n\nPython jest językiem dynamicznie typowanym.\n\n```python\nname = 'Jan'        # str\nage = 25            # int\nheight = 1.82       # float\nis_student = True   # bool\ncourses = [1, 2, 3] # list\n```",
			order: 2,
			completed: true,
		},
		{
			id: 303,
			courseId: 3,
			type: "video",
			title: "Pętle i instrukcje warunkowe",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 19,
			order: 3,
			completed: false,
		},
		{
			id: 304,
			courseId: 3,
			type: "text",
			title: "Funkcje i moduły",
			content:
				"# Funkcje w Pythonie\n\n```python\ndef greet(name, greeting='Cześć'):\n    return f'{greeting}, {name}!'\n\nprint(greet('Jan'))        # Cześć, Jan!\nprint(greet('Ania', 'Hej'))  # Hej, Ania!\n```",
			order: 4,
			completed: false,
		},
		{
			id: 305,
			courseId: 3,
			type: "quiz",
			title: "Quiz - Podstawy Python",
			questions: [
				{
					id: 0,
					question: "Jak zakomentować linijkę w Pythonie?",
					options: ["//", "#", "/*", "<!--"],
					correctAnswer: 1,
				},
				{
					id: 1,
					question: "Jaka będzie wartość: len([1,2,3])?",
					options: ["2", "3", "4", "1"],
					correctAnswer: 1,
				},
			],
			passingScore: 70,
			order: 5,
		},
	],
	4: [
		{
			id: 401,
			courseId: 4,
			type: "video",
			title: "Instalacja Node.js i npm",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 12,
			order: 1,
			completed: true,
		},
		{
			id: 402,
			courseId: 4,
			type: "text",
			title: "Moduły Node.js i require/import",
			content:
				"# Moduły w Node.js\n\n```js\n// CommonJS\nconst fs = require('fs');\n\n// ESModules\nimport { readFile } from 'fs/promises';\n```",
			order: 2,
			completed: true,
		},
		{
			id: 403,
			courseId: 4,
			type: "video",
			title: "Express.js - Tworzenie API",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 26,
			order: 3,
			completed: false,
		},
		{
			id: 404,
			courseId: 4,
			type: "video",
			title: "Middleware i routing",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 23,
			order: 4,
			completed: false,
		},
		{
			id: 405,
			courseId: 4,
			type: "quiz",
			title: "Quiz - Node.js i Express",
			questions: [
				{
					id: 0,
					question: "Co oznacza skrót npm?",
					options: [
						"Node Package Manager",
						"Node Program Manager",
						"Network Protocol Manager",
						"New Project Manager",
					],
					correctAnswer: 0,
				},
				{
					id: 1,
					question: "Jaki jest domyślny port serwera Express?",
					options: ["3000", "8000", "5000", "9000"],
					correctAnswer: 0,
				},
			],
			passingScore: 70,
			order: 5,
		},
	],
	5: [
		{
			id: 501,
			courseId: 5,
			type: "video",
			title: "Zasady UX Design",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 20,
			order: 1,
			completed: true,
		},
		{
			id: 502,
			courseId: 5,
			type: "text",
			title: "Wprowadzenie do Figmy",
			content:
				"# Figma - narzędzie projektanta\n\nFigma to wieloplatformowe narzędzie do projektowania UI/UX działające w przeglądarce.\n\n## Kluczowe funkcje\n- Frames i Auto Layout\n- Komponenty i warianty\n- Prototypowanie\n- Współpraca w czasie rzeczywistym",
			order: 2,
			completed: true,
		},
		{
			id: 503,
			courseId: 5,
			type: "video",
			title: "Prototypowanie i user flows",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 22,
			order: 3,
			completed: true,
		},
		{
			id: 504,
			courseId: 5,
			type: "video",
			title: "Testowanie użyteczności",
			content: "https://www.youtube.com/embed/W6NZfCO5SIk",
			duration: 18,
			order: 4,
			completed: false,
		},
		{
			id: 505,
			courseId: 5,
			type: "quiz",
			title: "Quiz - Podstawy UX",
			questions: [
				{
					id: 0,
					question: "Co to jest wireframe?",
					options: [
						"Finalny projekt wizualny",
						"Szkielet/szkic układu interfejsu",
						"Kod HTML strony",
						"Paleta kolorów",
					],
					correctAnswer: 1,
				},
				{
					id: 1,
					question: "Co oznacza skrót UX?",
					options: [
						"User Experience",
						"User Extension",
						"Ultra Experience",
						"User Export",
					],
					correctAnswer: 0,
				},
			],
			passingScore: 70,
			order: 5,
		},
	],
};

export const getLessonsByCourseId = courseId => {
	const id = Number(courseId);
	const lessons = lessonsByCourse[id] ?? [];
	const courseAssignments = assignments[id] ?? [];
	return [...lessons, ...courseAssignments].sort((a, b) => a.order - b.order);
};

// Zadania praktyczne dla kursów 1 i 2
export const assignments = {
	1: [
		{
			id: 1001,
			courseId: 1,
			type: "assignment",
			title: "Zadanie: Kalkulator w JavaScript",
			content: `Stwórz prosty kalkulator w czystym JavaScript obsługujący działania: +, -, *, /.

Wymagania:
- Obsługa błędu dzielenia przez zero
- Historia ostatnich 5 obliczeń
- Walidacja danych wejściowych
- Czytelny kod z komentarzami

Prześlij plik .js lub archiwum .zip z projektem.`,
			order: 6,
		},
		{
			id: 1002,
			courseId: 1,
			type: "assignment",
			title: "Zadanie: Tablica TODO z localStorage",
			content: `Zbuduj aplikację TODO z persystencją danych w localStorage.

Wymagania:
- Dodawanie i usuwanie zadań
- Oznaczanie jako ukończone
- Filtrowanie (wszystkie / aktywne / ukończone)
- Dane zapisywane między sesjami

Prześlij plik HTML z wbudowanym CSS i JS.`,
			order: 7,
		},
	],
	2: [
		{
			id: 2001,
			courseId: 2,
			type: "assignment",
			title: "Zadanie: Komponent formularza w React",
			content: `Stwórz komponent formularza rejestracji z walidacją.

Wymagania:
- Pola: imię, email, hasło, potwierdzenie hasła
- Walidacja w czasie rzeczywistym (React Hook Form lub własna)
- Komunikaty błędów przy każdym polu
- Przycisk submit aktywny tylko gdy formularz jest poprawny

Prześlij archiwum .zip z projektem (bez node_modules).`,
			order: 6,
		},
	],
};

export const getAssignmentsByCourseId = courseId =>
	assignments[Number(courseId)] ?? [];
