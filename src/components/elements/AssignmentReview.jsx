import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assignmentsService } from "@/api/services";
import {
	CheckCircle,
	XCircle,
	Clock,
	MessageSquare,
	ChevronDown,
	ChevronUp,
	Users,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_CONFIG = {
	pending:  { label: "Oczekuje",  color: "bg-yellow-100 text-yellow-800", icon: Clock },
	accepted: { label: "Zaliczone", color: "bg-green-100 text-green-800",   icon: CheckCircle },
	rejected: { label: "Odrzucone", color: "bg-red-100 text-red-800",       icon: XCircle },
};

function SubmissionCard({ submission, onAccept, onReject }) {
	const [expanded, setExpanded] = useState(false);
	const [feedback, setFeedback] = useState(submission.feedback ?? "");
	const cfg = STATUS_CONFIG[submission.status];
	const Icon = cfg.icon;

	return (
		<Card className="p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2 flex-wrap">
						<span className="font-medium text-sm text-gray-900">{submission.userName}</span>
						<span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
							<Icon className="h-3 w-3" />
							{cfg.label}
						</span>
					</div>
					<p className="text-xs text-gray-500 mt-0.5">{submission.submittedAt}</p>
					{submission.fileName && (
						<p className="text-xs text-blue-600 mt-1">📎 {submission.fileName} ({submission.fileSize})</p>
					)}
				</div>
				<button
					onClick={() => setExpanded(e => !e)}
					className="text-gray-400 hover:text-gray-600 flex-shrink-0">
					{expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
				</button>
			</div>

			{expanded && (
				<div className="mt-4 space-y-4 border-t pt-4">
					{submission.description && (
						<div>
							<p className="text-xs font-medium text-gray-500 mb-1">Opis studenta</p>
							<p className="text-sm text-gray-700 whitespace-pre-line">{submission.description}</p>
						</div>
					)}

					{submission.status === "pending" && (
						<div>
							<label className="block text-xs font-medium text-gray-500 mb-1">
								<MessageSquare className="h-3 w-3 inline mr-1" />
								Komentarz zwrotny (opcjonalny)
							</label>
							<textarea
								value={feedback}
								onChange={e => setFeedback(e.target.value)}
								rows={3}
								placeholder="Napisz komentarz do studenta..."
								className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
							/>
							<div className="flex gap-2 mt-3">
								<Button
									size="sm"
									onClick={() => onAccept(submission.id, feedback)}
									className="bg-green-600 hover:bg-green-700 flex-1">
									<CheckCircle className="h-4 w-4 mr-1.5" />
									Zalicz
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onReject(submission.id, feedback)}
									className="border-red-300 text-red-600 hover:bg-red-50 flex-1">
									<XCircle className="h-4 w-4 mr-1.5" />
									Odrzuć
								</Button>
							</div>
						</div>
					)}

					{submission.feedback && (
						<div className="bg-gray-50 rounded-md p-3">
							<p className="text-xs font-medium text-gray-500 mb-1">Twój komentarz</p>
							<p className="text-sm text-gray-700">{submission.feedback}</p>
						</div>
					)}
				</div>
			)}
		</Card>
	);
}

export function AssignmentReview({ lesson }) {
	const queryClient = useQueryClient();
	const [filter, setFilter] = useState("all");

	const { data: submissions = [] } = useQuery({
		queryKey: ["assignments", "all", lesson.id],
		queryFn: () => assignmentsService.getAllForLesson(lesson.id).then(r => r.data),
	});

	const reviewMutation = useMutation({
		mutationFn: ({ id, status, feedback }) => assignmentsService.review(id, status, feedback),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assignments", "all", lesson.id] }),
	});

	const filtered = submissions.filter(s =>
		filter === "all" ? true : s.status === filter
	);

	const counts = {
		all: submissions.length,
		pending: submissions.filter(s => s.status === "pending").length,
		accepted: submissions.filter(s => s.status === "accepted").length,
		rejected: submissions.filter(s => s.status === "rejected").length,
	};

	const updateSubmission = async (id, status, feedback) => {
		try {
			await reviewMutation.mutateAsync({ id, status, feedback });
			toast.success(status === "accepted" ? "Praca zaliczona!" : "Praca odrzucona.");
		} catch (error) {
			toast.error("Nie udało się zapisać oceny: " + (error.response?.data?.message ?? error.message));
		}
	};

	return (
		<div className="space-y-5">
			<div className="flex items-center justify-between flex-wrap gap-3">
				<div className="flex items-center gap-2">
					<Users className="h-5 w-5 text-gray-500" />
					<h3 className="font-semibold text-gray-800">
						Zgłoszenia — {lesson.title}
					</h3>
				</div>
				<div className="flex gap-1.5">
					{[["all", "Wszystkie"], ["pending", "Oczekujące"], ["accepted", "Zaliczone"], ["rejected", "Odrzucone"]].map(([val, label]) => (
						<button
							key={val}
							onClick={() => setFilter(val)}
							className={`px-3 py-1 text-xs rounded-full font-medium transition-colors ${
								filter === val
									? "bg-blue-600 text-white"
									: "bg-gray-100 text-gray-600 hover:bg-gray-200"
							}`}>
							{label} ({counts[val]})
						</button>
					))}
				</div>
			</div>

			{filtered.length === 0 ? (
				<div className="text-center py-12 text-gray-400">
					<Users className="h-10 w-10 mx-auto mb-2 opacity-40" />
					<p className="text-sm">Brak zgłoszeń</p>
				</div>
			) : (
				<div className="space-y-3">
					{filtered.map(sub => (
						<SubmissionCard
							key={sub.id}
							submission={sub}
							onAccept={(id, fb) => updateSubmission(id, "accepted", fb)}
							onReject={(id, fb) => updateSubmission(id, "rejected", fb)}
						/>
					))}
				</div>
			)}
		</div>
	);
}
