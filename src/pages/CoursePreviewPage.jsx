import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { coursesService, lessonsService } from "@/api/services";
import {
	ArrowLeft,
	Play,
	FileText,
	ChevronRight,
	Clock,
	BookOpen,
	HelpCircle,
	ClipboardList,
	Terminal,
} from "lucide-react";

const LESSON_ICONS = {
	video: Play,
	text: FileText,
	quiz: HelpCircle,
	assignment: ClipboardList,
	codelab: Terminal,
};

const LESSON_LABELS = {
	video: "Lekcja wideo",
	text: "Plansza tekstowa",
	quiz: "Quiz",
	assignment: "Zadanie",
	codelab: "Codelab",
};

export function CoursePreviewPage() {
	const { courseId } = useParams();
	const navigate = useNavigate();

	const { data: course, isLoading: courseLoading } = useQuery({
		queryKey: ["courses", courseId],
		queryFn: () => coursesService.getById(courseId).then(r => r.data),
	});

	const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
		queryKey: ["courses", courseId, "lessons"],
		queryFn: () => lessonsService.getByCourse(courseId).then(r => r.data),
	});

	const [selectedLessonId, setSelectedLessonId] = useState(null);
	const selectedLesson =
		lessons.find(l => l.id === selectedLessonId) ?? lessons[0] ?? null;

	const formatDuration = minutes => {
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
	};

	if (courseLoading || lessonsLoading) {
		return (
			<div className='flex items-center justify-center py-32'>
				<div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
			</div>
		);
	}

	if (!course) {
		return (
			<div className='flex items-center justify-center py-32 text-gray-500'>
				Kurs nie został znaleziony.
			</div>
		);
	}

	if (!selectedLesson) {
		return (
			<div className='coursePreview min-h-screen bg-gray-50'>
				<div className='bg-white border-b sticky top-0 z-10'>
					<div className='container mx-auto px-8 py-4'>
						<div className='flex items-center justify-between'>
							<div>
								<h1 className='text-xl font-bold text-gray-900'>
									Podgląd kursu
								</h1>
								<p className='text-sm text-gray-600'>{course.title}</p>
							</div>
							<Button
								variant='outline_border'
								size='md'
								onClick={() => navigate(-1)}>
								<ArrowLeft className='h-4 w-4 mr-2' />
								Powrót
							</Button>
						</div>
					</div>
				</div>
				<div className='flex items-center justify-center py-32 text-gray-500'>
					Ten kurs nie ma jeszcze żadnych lekcji. Dodaj lekcje w edytorze, aby
					zobaczyć podgląd.
				</div>
			</div>
		);
	}

	const totalLessons = lessons.length;
	const videoLessons = lessons.filter(l => l.type === "video").length;
	const textLessons = lessons.filter(l => l.type === "text").length;
	const totalDuration = lessons.reduce((sum, l) => sum + (l.duration ?? 0), 0);

	const currentIndex = lessons.findIndex(l => l.id === selectedLesson.id);
	const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
	const nextLesson =
		currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

	const SelectedIcon = LESSON_ICONS[selectedLesson.type] ?? FileText;

	return (
		<div className='coursePreview min-h-screen bg-gray-50'>
			{/* Header */}
			<div className='bg-white border-b sticky top-0 z-10'>
				<div className='container mx-auto px-8 py-4'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-3'>
							<div>
								<h1 className='text-xl font-bold text-gray-900'>
									Podgląd kursu
								</h1>
								<p className='text-sm text-gray-600'>{course.title}</p>
							</div>
						</div>
						<Button
							variant='outline_border'
							size='md'
							onClick={() => navigate(-1)}>
							<ArrowLeft className='h-4 w-4 mr-2' />
							Powrót
						</Button>
					</div>
				</div>
			</div>

			<div className='container mx-auto p-8'>
				<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
					{/* Główna zawartość - Player */}
					<div className='lg:col-span-2 space-y-6'>
						<Card className='overflow-hidden'>
							{selectedLesson.type === "video" ? (
								<>
									<div className='aspect-video bg-gray-900 flex items-center justify-center relative'>
										{course.thumbnail && (
											<img
												src={course.thumbnail}
												alt='Video thumbnail'
												className='w-full h-full object-cover opacity-50'
											/>
										)}
										<div className='absolute inset-0 flex items-center justify-center'>
											<div className='text-center'>
												<div className='bg-blue-600 rounded-full p-6 mx-auto mb-4 inline-flex'>
													<Play className='h-12 w-12 text-white' />
												</div>
												<p className='text-white text-lg font-semibold'>
													{selectedLesson.title}
												</p>
												<p className='text-gray-300 text-sm'>
													Podgląd materiału wideo
												</p>
											</div>
										</div>
									</div>
									<div className='bg-gray-100 p-4 border-t'>
										<div className='flex items-center justify-between text-sm text-gray-600'>
											<span>0:00 / {selectedLesson.duration ?? 0}:00</span>
											<div className='flex items-center gap-2'>
												<Clock className='h-4 w-4' />
												<span>{selectedLesson.duration ?? 0} min</span>
											</div>
										</div>
									</div>
								</>
							) : (
								<div className='p-8 bg-white min-h-[400px]'>
									<div className='flex items-center gap-3 mb-6'>
										<div className='p-3 rounded-lg bg-purple-100'>
											<SelectedIcon className='h-6 w-6 text-purple-600' />
										</div>
										<div>
											<h2 className='text-2xl font-bold text-gray-900'>
												{selectedLesson.title}
											</h2>
											<p className='text-sm text-gray-600'>
												{LESSON_LABELS[selectedLesson.type] ?? "Lekcja"}
											</p>
										</div>
									</div>
									<div className='prose prose-lg max-w-none'>
										<p className='text-gray-700 leading-relaxed whitespace-pre-wrap'>
											{selectedLesson.content || "Brak treści dla tej lekcji."}
										</p>
									</div>
								</div>
							)}
						</Card>

						{/* Lesson Info */}
						<Card className='p-6'>
							<h3 className='text-xl font-bold text-gray-900 mb-4'>
								{selectedLesson.title}
							</h3>
							<div className='flex items-center gap-4 text-sm text-gray-600 mb-4'>
								{selectedLesson.type === "video" ? (
									<>
										<div className='flex items-center gap-1'>
											<Play className='h-4 w-4' />
											<span>Lekcja wideo</span>
										</div>
										<div className='flex items-center gap-1'>
											<Clock className='h-4 w-4' />
											<span>{selectedLesson.duration ?? 0} min</span>
										</div>
									</>
								) : (
									<div className='flex items-center gap-1'>
										<SelectedIcon className='h-4 w-4' />
										<span>
											{LESSON_LABELS[selectedLesson.type] ?? "Lekcja"}
										</span>
									</div>
								)}
							</div>

							<div className='flex gap-3 pt-4 border-t'>
								<Button
									variant='outline'
									className='flex-1'
									disabled={!prevLesson}
									onClick={() =>
										prevLesson && setSelectedLessonId(prevLesson.id)
									}>
									← Poprzednia lekcja
								</Button>
								<Button
									variant='default'
									className='flex-1 bg-blue-600 hover:bg-blue-700'
									disabled={!nextLesson}
									onClick={() =>
										nextLesson && setSelectedLessonId(nextLesson.id)
									}>
									Następna lekcja →
								</Button>
							</div>
						</Card>

						{/* Course Description */}
						<Card className='p-6'>
							<h3 className='text-lg font-semibold text-gray-900 mb-3'>
								O kursie
							</h3>
							<p className='text-gray-700 leading-relaxed'>
								{course.description}
							</p>

							<div className='grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t'>
								<div className='text-center'>
									<BookOpen className='h-6 w-6 text-blue-600 mx-auto mb-2' />
									<p className='text-2xl font-bold text-gray-900'>
										{totalLessons}
									</p>
									<p className='text-xs text-gray-600'>Lekcji</p>
								</div>
								<div className='text-center'>
									<Play className='h-6 w-6 text-purple-600 mx-auto mb-2' />
									<p className='text-2xl font-bold text-gray-900'>
										{videoLessons}
									</p>
									<p className='text-xs text-gray-600'>Filmów</p>
								</div>
								<div className='text-center'>
									<FileText className='h-6 w-6 text-green-600 mx-auto mb-2' />
									<p className='text-2xl font-bold text-gray-900'>
										{textLessons}
									</p>
									<p className='text-xs text-gray-600'>Plansz</p>
								</div>
								<div className='text-center'>
									<Clock className='h-6 w-6 text-orange-600 mx-auto mb-2' />
									<p className='text-2xl font-bold text-gray-900'>
										{formatDuration(totalDuration)}
									</p>
									<p className='text-xs text-gray-600'>Treści</p>
								</div>
							</div>
						</Card>
					</div>

					{/* Sidebar - Lekcje */}
					<div className='lg:col-span-1'>
						<Card className='sticky top-24'>
							<div className='p-4 border-b bg-gray-50'>
								<h3 className='font-semibold text-gray-900'>Zawartość kursu</h3>
								<p className='text-sm text-gray-600'>
									{totalLessons} lekcji • {formatDuration(totalDuration)}
								</p>
							</div>

							<div className='max-h-[600px] overflow-y-auto'>
								{lessons.map((lesson, index) => {
									const isActive = selectedLesson.id === lesson.id;
									const Icon = LESSON_ICONS[lesson.type] ?? FileText;

									return (
										<button
											key={lesson.id}
											onClick={() => setSelectedLessonId(lesson.id)}
											className={`w-full text-left p-4 border-b transition-colors ${
												isActive
													? "bg-blue-50 border-l-4 border-l-blue-600"
													: "hover:bg-gray-50 border-l-4 border-l-transparent"
											}`}>
											<div className='flex items-start gap-3'>
												<div
													className={`p-2 rounded flex-shrink-0 ${
														isActive
															? lesson.type === "video"
																? "bg-blue-100"
																: "bg-purple-100"
															: "bg-gray-100"
													}`}>
													<Icon
														className={`h-4 w-4 ${
															isActive
																? lesson.type === "video"
																	? "text-blue-600"
																	: "text-purple-600"
																: "text-gray-600"
														}`}
													/>
												</div>
												<div className='flex-1 min-w-0'>
													<p
														className={`text-sm font-medium mb-1 ${
															isActive ? "text-blue-600" : "text-gray-900"
														}`}>
														{index + 1}. {lesson.title}
													</p>
													<div className='flex items-center gap-2 text-xs text-gray-600'>
														{lesson.type === "video" ? (
															<>
																<Play className='h-3 w-3' />
																<span>{lesson.duration ?? 0} min</span>
															</>
														) : (
															<>
																<Icon className='h-3 w-3' />
																<span>
																	{LESSON_LABELS[lesson.type] ?? "Lekcja"}
																</span>
															</>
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

							<div className='p-4 border-t bg-gray-50 space-y-3'>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-600'>Kategoria:</span>
									<Badge variant='secondary'>{course.category ?? "—"}</Badge>
								</div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-600'>Poziom:</span>
									<Badge variant='secondary'>{course.level ?? "—"}</Badge>
								</div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-600'>Cena:</span>
									<span className='font-semibold text-gray-900'>
										{course.price === 0 ? "Darmowy" : `${course.price} zł`}
									</span>
								</div>
							</div>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
