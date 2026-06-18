import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthContext } from "@/hooks";
import {
	ArrowLeft,
	Play,
	FileText,
	ChevronRight,
	Clock,
	CheckCircle,
	MessageSquare,
	ThumbsUp,
	Star,
	Send,
	AlertCircle,
	XCircle,
	HelpCircle,
	ClipboardList,
	Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { QuizDisplay } from "@/components/elements";
import {
	AssignmentSubmit,
	AssignmentReview,
	CodeLab,
} from "@/components/elements";
import ReactMarkdown from "react-markdown";
import { ConfirmDialog } from "@/components/portal";
import {
	coursesService,
	lessonsService,
	commentsService,
	progressService,
} from "@/api/services";

export function CoursePlayerPage() {
	const { courseId } = useParams();
	const navigate = useNavigate();
	const location = useLocation();

	// Placeholder aby nie crashował parser podczas refaktoru – usunięte poniżej

	// ─── Dane z API ──────────────────────────────────────────────────────────
	const { data: courseMetadata, isLoading: courseLoading } = useQuery({
		queryKey: ["course", courseId],
		queryFn: () => coursesService.getById(courseId).then(r => r.data),
		// jeśli kurs był przekazany przez location.state, użyj go jako placeholdera
		initialData: location.state?.course,
	});

	const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
		queryKey: ["lessons", courseId],
		queryFn: () => lessonsService.getByCourse(courseId).then(r => r.data),
		enabled: !!courseId,
	});

	const course = courseMetadata
		? { ...courseMetadata, lessons }
		: { id: courseId, title: "Ładowanie...", instructor: "", lessons };

	// ─── Stan lokalny ─────────────────────────────────────────────────────────
	const { user: authUser } = useAuthContext();
	const currentUser = {
		id: authUser?.id ?? 1,
		name: `${authUser?.firstName ?? ""} ${authUser?.lastName ?? ""}`.trim(),
		role: authUser?.role ?? "student",
		isInstructor: authUser?.role === "instructor" || authUser?.role === "admin",
	};

	const [selectedLesson, setSelectedLesson] = useState(null);
	const [commentText, setCommentText] = useState("");
	const [confirmRevoke, setConfirmRevoke] = useState(null); // id komentarza do cofnięcia
	const queryClient = useQueryClient();

	// Ustaw pierwszą lekcję gdy lessons się załadują
	const rawLesson = selectedLesson ?? lessons[0] ?? null;

	// Postęp kursu — realnie zapisany w backendzie (tabele lesson_progress / quiz_results)
	const { data: progressData } = useQuery({
		queryKey: ["progress", courseId],
		queryFn: () =>
			progressService.getCourseProgress(courseId).then(r => r.data),
		enabled: !!courseId,
	});
	const completedLessonIds = progressData?.completedLessons ?? [];

	// Scal dane lekcji z postępem z backendu — completed pochodzi z prawdziwego API
	const activeLesson = rawLesson
		? {
				...rawLesson,
				completed:
					completedLessonIds.includes(rawLesson.id) ??
					rawLesson.completed ??
					false,
			}
		: null;

	// Komentarze realnie zapisane w backendzie — odpytywane per aktywna lekcja
	const { data: comments = [] } = useQuery({
		queryKey: ["comments", activeLesson?.id],
		queryFn: () =>
			commentsService.getByLesson(activeLesson.id).then(r => r.data),
		enabled: !!activeLesson?.id,
	});

	const invalidateComments = () =>
		queryClient.invalidateQueries({ queryKey: ["comments", activeLesson?.id] });

	const addCommentMutation = useMutation({
		mutationFn: content => commentsService.create(activeLesson.id, content),
		onSuccess: invalidateComments,
	});
	const likeMutation = useMutation({
		mutationFn: commentId => commentsService.toggleLike(commentId),
		onSuccess: invalidateComments,
	});
	const proposeNoteMutation = useMutation({
		mutationFn: commentId => commentsService.proposeNote(commentId),
		onSuccess: invalidateComments,
	});
	const approveNoteMutation = useMutation({
		mutationFn: commentId => commentsService.approveNote(commentId),
		onSuccess: invalidateComments,
	});
	const rejectNoteMutation = useMutation({
		mutationFn: commentId => commentsService.rejectNote(commentId),
		onSuccess: invalidateComments,
	});
	const revokeNoteMutation = useMutation({
		mutationFn: commentId => commentsService.revokeNote(commentId),
		onSuccess: invalidateComments,
	});

	const invalidateProgress = () =>
		queryClient.invalidateQueries({ queryKey: ["progress", courseId] });

	const markCompleteMutation = useMutation({
		mutationFn: lessonId => lessonsService.markComplete(courseId, lessonId),
		onSuccess: invalidateProgress,
	});
	const submitQuizMutation = useMutation({
		mutationFn: passed => progressService.submitQuizResult(courseId, passed),
		onSuccess: invalidateProgress,
	});

	if (courseLoading || lessonsLoading) {
		return (
			<div className='flex items-center justify-center py-32'>
				<div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
			</div>
		);
	}

	if (!activeLesson) {
		return (
			<div className='flex items-center justify-center py-32 text-gray-500'>
				Brak lekcji dla tego kursu.
			</div>
		);
	}

	// Filtruj komentarze dla wybranej lekcji
	// Sortuj: najpierw community notes, potem według liczby polubień
	const sortedComments = [...comments].sort((a, b) => {
		if (a.isCommunityNote && !b.isCommunityNote) return -1;
		if (!a.isCommunityNote && b.isCommunityNote) return 1;
		return b.likes - a.likes;
	});

	const handleSendComment = async e => {
		e.preventDefault();

		if (!commentText.trim()) {
			toast.error("Wpisz treść komentarza");
			return;
		}

		try {
			await addCommentMutation.mutateAsync(commentText.trim());
			setCommentText("");
			toast.success("Komentarz dodany!");
		} catch (error) {
			toast.error(
				"Nie udało się dodać komentarza: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	const handleLikeComment = async commentId => {
		try {
			await likeMutation.mutateAsync(commentId);
		} catch (error) {
			toast.error(
				"Nie udało się zareagować na komentarz: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	const handleMarkAsCompleted = async () => {
		try {
			// Jeśli to quiz, zapisujemy wynik zaliczenia — quiz jest też zwykłą lekcją,
			// więc oznaczamy ją też jako ukończoną, żeby liczyła się do progresu.
			await markCompleteMutation.mutateAsync(activeLesson.id);

			if (activeLesson.type === "quiz") {
				await submitQuizMutation.mutateAsync(true);
				toast.success("Quiz ukończony! Kurs został oznaczony jako zaliczony!");
			} else {
				toast.success("Lekcja oznaczona jako ukończona!");
			}
		} catch (error) {
			toast.error(
				"Nie udało się zapisać postępu: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Zaproponuj komentarz jako notka społeczności (student)
	const handleProposeAsCommunityNote = async commentId => {
		try {
			await proposeNoteMutation.mutateAsync(commentId);
			toast.success("Komentarz zaproponowany jako notka społeczności!");
		} catch (error) {
			toast.error(
				"Nie udało się zaproponować notki: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Zatwierdź komentarz jako notka społeczności (autor)
	const handleApproveCommunityNote = async commentId => {
		try {
			await approveNoteMutation.mutateAsync(commentId);
			toast.success("Komentarz zatwierdzony jako notka społeczności!");
		} catch (error) {
			toast.error(
				"Nie udało się zatwierdzić komentarza: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Odrzuć propozycję notki społeczności (autor)
	const handleRejectCommunityNote = async commentId => {
		try {
			await rejectNoteMutation.mutateAsync(commentId);
			toast.info("Propozycja odrzucona");
		} catch (error) {
			toast.error(
				"Nie udało się odrzucić propozycji: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Cofnij zatwierdzenie notki społeczności
	const revokeCommunityNote = commentId => {
		setConfirmRevoke(commentId);
	};

	const executeRevoke = async () => {
		const commentId = confirmRevoke;
		setConfirmRevoke(null);

		try {
			await revokeNoteMutation.mutateAsync(commentId);
			toast.success("Zatwierdzenie cofnięte");
		} catch (error) {
			toast.error(
				"Nie udało się cofnąć zatwierdzenia: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Sprawdź czy zalogowany użytkownik jest autorem kursu

	return (
		<div className='coursePlayer min-h-screen bg-gray-50'>
			{/* Header */}
			<div className='bg-white border-b sticky top-0 z-10'>
				<div className='container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4'>
					<div className='flex items-center justify-between gap-3 sm:gap-4'>
						<div className='flex items-center gap-2 sm:gap-3 min-w-0'>
							<div className='min-w-0'>
								<h1 className='text-base sm:text-lg font-bold text-gray-900 truncate'>
									{course.title}
								</h1>
								<p className='text-xs text-gray-600 truncate'>
									Instruktor: {course.instructor}
								</p>
							</div>
						</div>
						<Button
							variant='outline_border'
							size='md'
							className='text-xs sm:text-sm flex-shrink-0'
							onClick={() => navigate("/dashboard")}>
							<ArrowLeft className='h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2' />
							<span className='hidden sm:inline'>Powrót</span>
							<span className='sm:hidden'>Wróć</span>
						</Button>
					</div>
				</div>
			</div>

			<div className='container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
				<div className='grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6'>
					{/* Główna zawartość - Player + Comments */}
					<div className='lg:col-span-2 space-y-4 sm:space-y-6'>
						{/* Player / Content Display */}
						<Card className='overflow-hidden'>
							{activeLesson.type === "quiz" ? (
								<Card className='overflow-hidden p-4 sm:p-6 lg:p-8'>
									<QuizDisplay
										lesson={activeLesson}
										onComplete={handleMarkAsCompleted}
									/>
								</Card>
							) : activeLesson.type === "assignment" ? (
								<Card className='overflow-hidden p-4 sm:p-6 lg:p-8'>
									{currentUser.isInstructor ? (
										<AssignmentReview
											lesson={activeLesson}
											courseId={courseId}
										/>
									) : (
										<AssignmentSubmit
											lesson={activeLesson}
											courseId={courseId}
										/>
									)}
								</Card>
							) : activeLesson.type === "codelab" ? (
								<Card className='overflow-hidden p-4 sm:p-6 lg:p-8'>
									<CodeLab
										lesson={activeLesson}
										courseId={courseId}
										onComplete={handleMarkAsCompleted}
									/>
								</Card>
							) : activeLesson.type === "video" ? (
								<>
									{/* Video Player */}
									<div className='aspect-video bg-gray-900 flex items-center justify-center relative'>
										<div className='absolute inset-0 flex items-center justify-center'>
											<div className='text-center'>
												<div className='bg-blue-600 rounded-full p-6 mx-auto mb-4 inline-flex'>
													<Play className='h-12 w-12 text-white' />
												</div>
												<p className='text-white text-lg font-semibold'>
													{activeLesson.title}
												</p>
												<p className='text-gray-300 text-sm'>
													Kliknij aby odtworzyć
												</p>
											</div>
										</div>
									</div>
									{/* Video Controls Bar */}
									<div className='bg-gray-100 p-4 border-t'>
										<div className='flex items-center justify-between text-sm text-gray-600'>
											<span>0:00 / {activeLesson.duration}:00</span>
											<div className='flex items-center gap-2'>
												<Clock className='h-4 w-4' />
												<span>{activeLesson.duration} min</span>
											</div>
										</div>
									</div>
								</>
							) : (
								<>
									{/* Text Content Display */}
									<div className='p-8 bg-white'>
										<div className='flex items-center gap-3 mb-6'>
											<div className='p-3 rounded-lg bg-purple-100'>
												<FileText className='h-6 w-6 text-purple-600' />
											</div>
											<div>
												<h2 className='text-2xl font-bold text-gray-900'>
													{activeLesson.title}
												</h2>
												<p className='text-sm text-gray-600'>
													Plansza tekstowa
												</p>
											</div>
										</div>
										<div className='prose prose-lg max-w-none p-6'>
											<ReactMarkdown>{activeLesson.content}</ReactMarkdown>
										</div>
									</div>
								</>
							)}
						</Card>

						{/* Lesson Info + Navigation */}
						<Card className='p-6'>
							<div className='flex items-center justify-between mb-4'>
								<h3 className='text-xl font-bold text-gray-900'>
									{activeLesson.title}
								</h3>
								{activeLesson?.completed ? (
									<Badge className='bg-green-600'>
										<CheckCircle className='h-3 w-3 mr-1' />
										Ukończone
									</Badge>
								) : (
									<Button
										size='sm'
										variant='outline'
										onClick={handleMarkAsCompleted}>
										<CheckCircle className='h-4 w-4 mr-2' />
										Oznacz jako ukończone
									</Button>
								)}
							</div>

							{/* Navigation Buttons */}
							<div className='flex gap-3 pt-4 border-t'>
								<Button
									variant='outline'
									className='flex-1'
									disabled={activeLesson.order === 1}
									onClick={() => {
										const prevLesson = course.lessons.find(
											l => l.order === activeLesson.order - 1,
										);
										if (prevLesson) setSelectedLesson(prevLesson);
									}}>
									← Poprzednia lekcja
								</Button>
								<Button
									variant='default'
									className='flex-1 bg-blue-600 hover:bg-blue-700'
									disabled={
										activeLesson.order === (course.lessons?.length ?? 0)
									}
									onClick={() => {
										const nextLesson = course.lessons.find(
											l => l.order === activeLesson.order + 1,
										);
										if (nextLesson) setSelectedLesson(nextLesson);
									}}>
									Następna lekcja →
								</Button>
							</div>
						</Card>

						{/* Comments Section */}
						<Card className='p-6'>
							<h3 className='text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2'>
								<MessageSquare className='h-5 w-5' />
								Komentarze ({comments.length})
							</h3>

							{/* Add Comment Form */}
							<form onSubmit={handleSendComment} className='mb-6'>
								<textarea
									rows={3}
									placeholder='Dodaj komentarz do tej lekcji...'
									value={commentText}
									onChange={e => setCommentText(e.target.value)}
									className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-2'
								/>
								<div className='flex justify-between items-center'>
									<p className='text-xs text-gray-500'>
										{commentText.length} / 500 znaków
									</p>
									<Button
										type='submit'
										size='sm'
										disabled={
											addCommentMutation.isPending || !commentText.trim()
										}
										className='bg-blue-600 hover:bg-blue-700'>
										{addCommentMutation.isPending ? (
											<>
												<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2' />
												Wysyłanie...
											</>
										) : (
											<>
												<Send className='h-4 w-4 mr-2' />
												Dodaj komentarz
											</>
										)}
									</Button>
								</div>
							</form>

							{/* Comments List */}
							<div className='space-y-4'>
								{sortedComments.length === 0 ? (
									<div className='text-center py-8 text-gray-500'>
										<MessageSquare className='h-12 w-12 mx-auto mb-2 opacity-50' />
										<p>Brak komentarzy do tej lekcji</p>
										<p className='text-sm'>Bądź pierwszy!</p>
									</div>
								) : (
									sortedComments.map(comment => (
										<div
											key={comment.id}
											className={`
												rounded-lg p-4 
												${
													comment.isCommunityNote
														? "bg-blue-50 border-2 border-blue-200"
														: "bg-gray-50"
												}
											`}>
											{/* Community Note Badge */}
											{comment.isCommunityNote && (
												<div className='mb-3 flex items-center justify-between'>
													<div>
														<Badge className='bg-blue-600'>
															<Star className='h-3 w-3 mr-1' />
															Notka społeczności
														</Badge>
														<p className='text-xs text-blue-700 mt-1'>
															Zatwierdzone przez {comment.approvedBy}
														</p>
													</div>
													{currentUser.isInstructor && (
														<Button
															size='sm'
															variant='outline'
															className='text-xs border-red-300 text-red-600 hover:bg-red-50'
															onClick={() => revokeCommunityNote(comment.id)}>
															<XCircle className='h-3 w-3 mr-1' />
															Cofnij
														</Button>
													)}
												</div>
											)}

											{/* User Info */}
											<div className='flex items-start gap-3'>
												<img
													src={comment.userAvatar}
													alt={comment.user}
													className='h-10 w-10 rounded-full'
												/>
												<div className='flex-1'>
													<div className='flex items-center justify-between mb-2'>
														<div>
															<p className='font-semibold text-gray-900'>
																{comment.user}
															</p>
															<p className='text-xs text-gray-500'>
																{comment.createdAt}
															</p>
														</div>
													</div>

													{/* Comment Content */}
													<p className='text-sm text-gray-700 mb-3'>
														{comment.content}
													</p>

													{/* Comment Actions */}
													<div className='flex items-center gap-4'>
														<button
															onClick={() => handleLikeComment(comment.id)}
															className={`
																flex items-center gap-1 text-sm transition-colors
																${
																	comment.isLiked
																		? "text-blue-600 font-semibold"
																		: "text-gray-600 hover:text-blue-600"
																}
															`}>
															<ThumbsUp
																className={`h-4 w-4 ${
																	comment.isLiked ? "fill-blue-600" : ""
																}`}
															/>
															<span>{comment.likes}</span>
														</button>

														{/* Przycisk dla studenta - zaproponuj jako notka */}
														{currentUser.role === "student" &&
															!comment.isCommunityNote &&
															!comment.pendingApproval && (
																<Button
																	size='sm'
																	variant='outline'
																	onClick={() =>
																		handleProposeAsCommunityNote(comment.id)
																	}>
																	<Star className='h-3 w-3 mr-1' />
																	Zaproponuj jako notka
																</Button>
															)}

														{/* Status oczekiwania dla studenta */}
														{comment.pendingApproval &&
															currentUser.role === "student" && (
																<Badge
																	variant='secondary'
																	className='bg-yellow-100 text-yellow-800'>
																	<Clock className='h-3 w-3 mr-1' />
																	Oczekuje na zatwierdzenie
																</Badge>
															)}

														{/* Przyciski dla autora - zatwierdź/odrzuć */}
														{currentUser.isInstructor &&
															!comment.isCommunityNote &&
															comment.pendingApproval && (
																<div className='flex gap-2'>
																	<Button
																		size='sm'
																		className='bg-green-600 hover:bg-green-700'
																		onClick={() =>
																			handleApproveCommunityNote(comment.id)
																		}>
																		<CheckCircle className='h-3 w-3 mr-1' />
																		Zatwierdź
																	</Button>
																	<Button
																		size='sm'
																		variant='outline'
																		onClick={() =>
																			handleRejectCommunityNote(comment.id)
																		}>
																		<XCircle className='h-3 w-3 mr-1' />
																		Odrzuć
																	</Button>
																</div>
															)}
													</div>
												</div>
											</div>
										</div>
									))
								)}
							</div>
						</Card>
					</div>

					{/* Sidebar - Lesson List */}
					<div className='lg:col-span-1'>
						<Card className='sticky top-24'>
							<div className='p-4 border-b bg-gray-50'>
								<h3 className='font-semibold text-gray-900'>Lista lekcji</h3>
								<p className='text-sm text-gray-600'>
									{course.lessons.filter(l => l.completed).length} /{" "}
									{course.lessons.length} ukończone
								</p>
							</div>

							{/* Lessons List */}
							<div className='max-h-[600px] overflow-y-auto'>
								{course.lessons.map((lesson, index) => {
									const isActive = activeLesson.id === lesson.id;
									const isCompleted =
										completedLessonIds.includes(lesson.id) ??
										lesson.completed ??
										false;
									const Icon =
										lesson.type === "video"
											? Play
											: lesson.type === "quiz"
												? HelpCircle
												: lesson.type === "assignment"
													? ClipboardList
													: lesson.type === "codelab"
														? Terminal
														: FileText;

									return (
										<button
											key={lesson.id}
											onClick={() => setSelectedLesson(lesson)}
											className={`
												w-full text-left p-4 border-b transition-colors
												${
													isActive
														? "bg-blue-50 border-l-4 border-l-blue-600"
														: "hover:bg-gray-50 border-l-4 border-l-transparent"
												}
											`}>
											<div className='flex items-start gap-3'>
												{/* Lesson Icon */}
												<div
													className={`
														p-2 rounded flex-shrink-0
														${
															isActive
																? lesson.type === "video"
																	? "bg-blue-100"
																	: "bg-purple-100"
																: "bg-gray-100"
														}
													`}>
													<Icon
														className={`
															h-4 w-4
															${
																isActive
																	? lesson.type === "video"
																		? "text-blue-600"
																		: "text-purple-600"
																	: "text-gray-600"
															}
														`}
													/>
												</div>

												{/* Lesson Info */}
												<div className='flex-1 min-w-0'>
													<p
														className={`
															text-sm font-medium mb-1
															${isActive ? "text-blue-600" : "text-gray-900"}
														`}>
														{index + 1}. {lesson.title}
													</p>
													<div className='flex items-center gap-2 text-xs text-gray-600'>
														{lesson.type === "video" && (
															<>
																<Clock className='h-3 w-3' />
																<span>{lesson.duration} min</span>
															</>
														)}
														{isCompleted && (
															<Badge
																variant='secondary'
																className='bg-green-100 text-green-800'>
																<CheckCircle className='h-3 w-3' />
															</Badge>
														)}
													</div>
												</div>

												{isActive && (
													<ChevronRight className='h-5 w-5 text-blue-600 flex-shrink-0' />
												)}
											</div>
										</button>
									);
								})}
							</div>

							{/* Progress Bar */}
							<div className='p-4 border-t bg-gray-50'>
								<div className='flex justify-between text-sm mb-2'>
									<span className='text-gray-600'>Postęp kursu</span>
									<span className='font-semibold text-gray-900'>
										{progressData?.progress ?? 0}%
									</span>
								</div>
								<div className='w-full bg-gray-200 rounded-full h-2'>
									<div
										className='bg-blue-600 h-2 rounded-full transition-all'
										style={{
											width: `${progressData?.progress ?? 0}%`,
										}}></div>
								</div>
							</div>
						</Card>
					</div>
				</div>
			</div>

			<ConfirmDialog
				isOpen={confirmRevoke !== null}
				title='Cofnij zatwierdzenie'
				message='Czy na pewno chcesz cofnąć zatwierdzenie tej notki społeczności? Wróci do zwykłego komentarza.'
				variant='warning'
				confirmLabel='Cofnij zatwierdzenie'
				onConfirm={executeRevoke}
				onCancel={() => setConfirmRevoke(null)}
			/>
		</div>
	);
}
