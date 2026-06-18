import { useState, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assignmentsService } from "@/api/services";
import {
	Upload,
	FileText,
	CheckCircle,
	Clock,
	XCircle,
	Trash2,
	Send,
	Paperclip,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_CONFIG = {
	pending:  { label: "Oczekuje",    color: "bg-yellow-100 text-yellow-800", icon: Clock },
	accepted: { label: "Zaliczone",   color: "bg-green-100 text-green-800",   icon: CheckCircle },
	rejected: { label: "Odrzucone",   color: "bg-red-100 text-red-800",       icon: XCircle },
};

const ALLOWED_TYPES = [
	"application/pdf",
	"application/zip",
	"application/x-zip-compressed",
	"text/plain",
	"image/png",
	"image/jpeg",
];

const MAX_SIZE_MB = 10;

// Konwertuje File na base64 (bez prefiksu data:...) do wysłania w JSON
function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result.split(",")[1]);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

export function AssignmentSubmit({ lesson }) {
	const queryClient = useQueryClient();

	const { data: submissions = [] } = useQuery({
		queryKey: ["assignments", "mine", lesson.id],
		queryFn: () => assignmentsService.getMine(lesson.id).then(r => r.data),
	});

	const submitMutation = useMutation({
		mutationFn: submissionData => assignmentsService.submit(lesson.id, submissionData),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assignments", "mine", lesson.id] }),
	});

	const [description, setDescription] = useState("");
	const [file, setFile] = useState(null);
	const [isDragging, setIsDragging] = useState(false);
	const fileInputRef = useRef(null);

	const latestSubmission = submissions[submissions.length - 1] ?? null;
	const hasAccepted = submissions.some(s => s.status === "accepted");

	const validateFile = f => {
		if (!ALLOWED_TYPES.includes(f.type)) {
			toast.error("Niedozwolony typ pliku. Dozwolone: PDF, ZIP, TXT, PNG, JPG");
			return false;
		}
		if (f.size > MAX_SIZE_MB * 1024 * 1024) {
			toast.error(`Plik jest za duży. Maksymalny rozmiar: ${MAX_SIZE_MB}MB`);
			return false;
		}
		return true;
	};

	const handleFileChange = e => {
		const f = e.target.files?.[0];
		if (f && validateFile(f)) setFile(f);
	};

	const handleDrop = useCallback(e => {
		e.preventDefault();
		setIsDragging(false);
		const f = e.dataTransfer.files?.[0];
		if (f && validateFile(f)) setFile(f);
	}, []);

	const handleDragOver = e => { e.preventDefault(); setIsDragging(true); };
	const handleDragLeave = () => setIsDragging(false);

	const handleSubmit = async () => {
		if (!file && !description.trim()) {
			toast.error("Dodaj plik lub opis rozwiązania");
			return;
		}

		try {
			const fileData = file ? await fileToBase64(file) : null;

			await submitMutation.mutateAsync({
				description: description.trim(),
				fileName: file?.name ?? null,
				fileSize: file?.size ?? null,
				fileData,
			});

			setFile(null);
			setDescription("");
			toast.success("Praca przesłana! Czekaj na ocenę instruktora.");
		} catch (error) {
			toast.error("Nie udało się przesłać pracy: " + (error.response?.data?.message ?? error.message));
		}
	};

	return (
		<div className="space-y-6">
			{/* Nagłówek */}
			<div className="flex items-center gap-3">
				<div className="p-3 rounded-lg bg-blue-100">
					<FileText className="h-6 w-6 text-blue-600" />
				</div>
				<div>
					<h2 className="text-2xl font-bold text-gray-900">{lesson.title}</h2>
					<p className="text-sm text-gray-600">Zadanie praktyczne</p>
				</div>
			</div>

			{/* Treść zadania */}
			{lesson.content && (
				<Card className="p-5 bg-blue-50 border-blue-200">
					<h3 className="font-semibold text-blue-900 mb-2">Treść zadania</h3>
					<p className="text-sm text-blue-800 whitespace-pre-line">{lesson.content}</p>
				</Card>
			)}

			{/* Status ostatniego zgłoszenia */}
			{latestSubmission && (
				<Card className={`p-4 border ${hasAccepted ? "border-green-200 bg-green-50" : "border-gray-200"}`}>
					<div className="flex items-center justify-between flex-wrap gap-3">
						<div>
							<p className="text-sm font-medium text-gray-700">Ostatnie zgłoszenie</p>
							<p className="text-xs text-gray-500">{latestSubmission.submittedAt}</p>
							{latestSubmission.feedback && (
								<p className="text-sm mt-2 text-gray-700">
									<span className="font-medium">Komentarz instruktora: </span>
									{latestSubmission.feedback}
								</p>
							)}
						</div>
						<div className="flex items-center gap-2">
							{(() => {
								const cfg = STATUS_CONFIG[latestSubmission.status];
								const Icon = cfg.icon;
								return (
									<span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${cfg.color}`}>
										<Icon className="h-3.5 w-3.5" />
										{cfg.label}
									</span>
								);
							})()}
						</div>
					</div>
				</Card>
			)}

			{/* Formularz — ukryty gdy zaliczone */}
			{!hasAccepted && (
				<Card className="p-5">
					<h3 className="font-semibold text-gray-800 mb-4">
						{latestSubmission ? "Prześlij poprawioną wersję" : "Prześlij rozwiązanie"}
					</h3>

					{/* Drag & drop */}
					<div
						onDrop={handleDrop}
						onDragOver={handleDragOver}
						onDragLeave={handleDragLeave}
						onClick={() => fileInputRef.current?.click()}
						className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
							isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
						}`}>
						<input
							ref={fileInputRef}
							type="file"
							className="hidden"
							accept=".pdf,.zip,.txt,.png,.jpg,.jpeg"
							onChange={handleFileChange}
						/>
						{file ? (
							<div className="flex items-center justify-center gap-3">
								<Paperclip className="h-5 w-5 text-blue-600" />
								<span className="text-sm font-medium text-blue-700">{file.name}</span>
								<span className="text-xs text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
								<button
									onClick={e => { e.stopPropagation(); setFile(null); }}
									className="text-red-500 hover:text-red-700">
									<Trash2 className="h-4 w-4" />
								</button>
							</div>
						) : (
							<div>
								<Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
								<p className="text-sm text-gray-600">Przeciągnij plik lub kliknij żeby wybrać</p>
								<p className="text-xs text-gray-400 mt-1">PDF, ZIP, TXT, PNG, JPG — max {MAX_SIZE_MB}MB</p>
							</div>
						)}
					</div>

					{/* Opis */}
					<div className="mt-4">
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Opis rozwiązania <span className="text-gray-400 font-normal">(opcjonalne)</span>
						</label>
						<textarea
							value={description}
							onChange={e => setDescription(e.target.value)}
							rows={4}
							maxLength={1000}
							placeholder="Opisz swoje podejście do zadania, napotkane problemy lub pytania do instruktora..."
							className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
						/>
						<p className="text-xs text-gray-400 text-right">{description.length}/1000</p>
					</div>

					<Button
						onClick={handleSubmit}
						disabled={submitMutation.isPending || (!file && !description.trim())}
						className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
						<Send className="h-4 w-4 mr-2" />
						{submitMutation.isPending ? "Przesyłanie..." : "Prześlij pracę"}
					</Button>
				</Card>
			)}

			{/* Historia zgłoszeń */}
			{submissions.length > 1 && (
				<div>
					<h3 className="text-sm font-semibold text-gray-700 mb-3">
						Historia zgłoszeń ({submissions.length})
					</h3>
					<div className="space-y-2">
						{[...submissions].reverse().slice(1).map(sub => {
							const cfg = STATUS_CONFIG[sub.status];
							const Icon = cfg.icon;
							return (
								<div key={sub.id} className="flex items-center justify-between px-4 py-3 rounded-lg bg-gray-50 border border-gray-200">
									<div>
										<p className="text-sm text-gray-700">{sub.fileName ?? "Tylko opis"}</p>
										<p className="text-xs text-gray-400">{sub.submittedAt}</p>
									</div>
									<span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
										<Icon className="h-3 w-3" />
										{cfg.label}
									</span>
								</div>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}
