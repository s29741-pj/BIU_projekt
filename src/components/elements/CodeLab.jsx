import { useState, useCallback, useRef } from "react";
import Editor from "@monaco-editor/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks";
import {
	Play,
	RotateCcw,
	CheckCircle,
	XCircle,
	Clock,
	Code,
	Lightbulb,
	ChevronDown,
	ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

// ─── Silnik testów ────────────────────────────────────────────────────────────

function runTests(userCode, tests) {
	const results = [];

	for (const test of tests) {
		try {
			// Uruchamiamy kod użytkownika w izolowanej funkcji
			// eslint-disable-next-line no-new-func
			const fn = new Function(`
				${userCode}
				return (${test.call});
			`);

			const actual = fn();
			const expected = test.expected;

			const passed =
				JSON.stringify(actual) === JSON.stringify(expected);

			results.push({
				...test,
				passed,
				actual,
				error: null,
			});
		} catch (err) {
			results.push({
				...test,
				passed: false,
				actual: null,
				error: err.message,
			});
		}
	}

	return results;
}

// ─── Komponent pojedynczego wyniku testu ─────────────────────────────────────

function TestResult({ result, index }) {
	const [expanded, setExpanded] = useState(!result.passed);

	return (
		<div className={`rounded-lg border ${result.passed ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
			<button
				onClick={() => setExpanded(e => !e)}
				className="w-full flex items-center justify-between px-4 py-3 text-left">
				<div className="flex items-center gap-2">
					{result.passed
						? <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
						: <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
					}
					<span className={`text-sm font-medium ${result.passed ? "text-green-800" : "text-red-800"}`}>
						Test {index + 1}: {result.description}
					</span>
				</div>
				{expanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
			</button>

			{expanded && (
				<div className="px-4 pb-3 space-y-1.5 border-t border-current border-opacity-10">
					<div className="mt-2 font-mono text-xs space-y-1">
						<p className="text-gray-600">
							<span className="font-semibold">Wywołanie:</span>{" "}
							<code className="bg-white/70 px-1.5 py-0.5 rounded">{result.call}</code>
						</p>
						<p className="text-gray-600">
							<span className="font-semibold">Oczekiwano:</span>{" "}
							<code className="bg-white/70 px-1.5 py-0.5 rounded">{JSON.stringify(result.expected)}</code>
						</p>
						{!result.passed && (
							<p className={result.error ? "text-red-700" : "text-gray-600"}>
								<span className="font-semibold">{result.error ? "Błąd:" : "Otrzymano:"}</span>{" "}
								<code className="bg-white/70 px-1.5 py-0.5 rounded">
									{result.error ?? JSON.stringify(result.actual)}
								</code>
							</p>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

// ─── Główny komponent ─────────────────────────────────────────────────────────

export function CodeLab({ lesson, courseId, onComplete }) {
	const storageKey = `codelab_${courseId}_${lesson.id}`;
	const [savedCode, setSavedCode] = useLocalStorage(storageKey, lesson.starterCode ?? "");

	const [code, setCode] = useState(savedCode || lesson.starterCode || "");
	const [testResults, setTestResults] = useState(null);
	const [isRunning, setIsRunning] = useState(false);
	const [showHint, setShowHint] = useState(false);
	const [completed, setCompleted] = useLocalStorage(`${storageKey}_done`, false);
	const editorRef = useRef(null);

	const handleEditorMount = (editor) => {
		editorRef.current = editor;
	};

	const handleRun = useCallback(async () => {
		setIsRunning(true);
		setTestResults(null);

		// Krótkie opóźnienie żeby UI miało czas się zaktualizować
		await new Promise(r => setTimeout(r, 150));

		const results = runTests(code, lesson.tests);
		setTestResults(results);
		setSavedCode(code);

		const allPassed = results.every(r => r.passed);
		const passedCount = results.filter(r => r.passed).length;

		if (allPassed) {
			toast.success(`Wszystkie testy przeszły! (${passedCount}/${results.length})`);
			if (!completed) {
				setCompleted(true);
				onComplete?.();
			}
		} else {
			toast.error(`${passedCount}/${results.length} testów przeszło`);
		}

		setIsRunning(false);
	}, [code, lesson.tests, setSavedCode, completed, setCompleted, onComplete]);

	const handleReset = () => {
		setCode(lesson.starterCode ?? "");
		setTestResults(null);
		toast.info("Kod zresetowany do punktu startowego");
	};

	const allPassed = testResults?.every(r => r.passed);
	const passedCount = testResults?.filter(r => r.passed).length ?? 0;

	return (
		<div className="space-y-5">
			{/* Nagłówek */}
			<div className="flex items-start gap-3">
				<div className="p-3 rounded-lg bg-indigo-100 flex-shrink-0">
					<Code className="h-6 w-6 text-indigo-600" />
				</div>
				<div className="flex-1">
					<div className="flex items-center gap-2 flex-wrap">
						<h2 className="text-2xl font-bold text-gray-900">{lesson.title}</h2>
						{completed && (
							<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
								<CheckCircle className="h-3.5 w-3.5" /> Zaliczone
							</span>
						)}
					</div>
					<p className="text-sm text-gray-500 mt-0.5">
						Laboratorium kodu · {lesson.language ?? "JavaScript"} · {lesson.tests.length} testów
					</p>
				</div>
			</div>

			{/* Opis zadania */}
			<Card className="p-5 bg-indigo-50 border-indigo-200">
				<h3 className="font-semibold text-indigo-900 mb-2">Zadanie</h3>
				<p className="text-sm text-indigo-800 whitespace-pre-line leading-relaxed">
					{lesson.content}
				</p>

				{/* Przykłady */}
				{lesson.examples && (
					<div className="mt-4 space-y-2">
						<p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">Przykłady</p>
						{lesson.examples.map((ex, i) => (
							<div key={i} className="font-mono text-xs bg-indigo-100/70 rounded px-3 py-2">
								<span className="text-indigo-600">{ex.input}</span>
								<span className="text-indigo-400 mx-2">→</span>
								<span className="text-indigo-900 font-semibold">{ex.output}</span>
							</div>
						))}
					</div>
				)}

				{/* Wskazówka */}
				{lesson.hint && (
					<div className="mt-3">
						<button
							onClick={() => setShowHint(h => !h)}
							className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium">
							<Lightbulb className="h-3.5 w-3.5" />
							{showHint ? "Ukryj wskazówkę" : "Pokaż wskazówkę"}
						</button>
						{showHint && (
							<p className="mt-2 text-xs text-indigo-700 bg-indigo-100/70 rounded px-3 py-2">
								💡 {lesson.hint}
							</p>
						)}
					</div>
				)}
			</Card>

			{/* Edytor */}
			<Card className="overflow-hidden border-gray-300">
				<div className="flex items-center justify-between px-4 py-2 bg-gray-800 text-gray-300">
					<div className="flex items-center gap-2">
						<div className="flex gap-1.5">
							<div className="w-3 h-3 rounded-full bg-red-500" />
							<div className="w-3 h-3 rounded-full bg-yellow-500" />
							<div className="w-3 h-3 rounded-full bg-green-500" />
						</div>
						<span className="text-xs font-mono ml-2 text-gray-400">
							solution.{lesson.language === "javascript" ? "js" : lesson.language ?? "js"}
						</span>
					</div>
					<button
						onClick={handleReset}
						className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 transition-colors">
						<RotateCcw className="h-3 w-3" />
						Reset
					</button>
				</div>
				<Editor
					height="320px"
					language={lesson.language ?? "javascript"}
					value={code}
					onChange={val => setCode(val ?? "")}
					onMount={handleEditorMount}
					theme="vs-dark"
					options={{
						fontSize: 14,
						minimap: { enabled: false },
						scrollBeyondLastLine: false,
						lineNumbers: "on",
						renderLineHighlight: "line",
						tabSize: 2,
						wordWrap: "on",
						automaticLayout: true,
						padding: { top: 12, bottom: 12 },
					}}
				/>
			</Card>

			{/* Przycisk uruchomienia */}
			<div className="flex items-center gap-3">
				<Button
					onClick={handleRun}
					disabled={isRunning || !code.trim()}
					className="bg-indigo-600 hover:bg-indigo-700 px-6">
					{isRunning
						? <><Clock className="h-4 w-4 mr-2 animate-spin" />Uruchamianie...</>
						: <><Play className="h-4 w-4 mr-2" />Uruchom testy</>
					}
				</Button>
				{testResults && (
					<span className={`text-sm font-medium ${allPassed ? "text-green-600" : "text-red-600"}`}>
						{passedCount}/{testResults.length} testów przeszło
					</span>
				)}
			</div>

			{/* Wyniki testów */}
			{testResults && (
				<div className="space-y-2">
					<h3 className="text-sm font-semibold text-gray-700">Wyniki testów</h3>
					{testResults.map((result, i) => (
						<TestResult key={i} result={result} index={i} />
					))}
				</div>
			)}
		</div>
	);
}
