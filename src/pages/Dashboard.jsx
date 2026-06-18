import { useMemo, useCallback } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
	CoursePreview,
	CourseCard,
	FilterBar,
	GamificationPanel,
} from "@/components/elements";
import { coursesService, progressService } from "@/api/services";

export function Dashboard() {
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();

	const { data: courses = [], isLoading } = useQuery({
		queryKey: ["courses", "enrolled"],
		queryFn: () => coursesService.getEnrolled().then(r => r.data),
	});

	// Postęp jest per-user na backendzie (tabela lesson_progress / quiz_results) —
	// jedno zapytanie na każdy zapisany kurs, równolegle.
	const progressQueries = useQueries({
		queries: courses.map(course => ({
			queryKey: ["progress", course.id],
			queryFn: () =>
				progressService.getCourseProgress(course.id).then(r => r.data),
			enabled: !!course.id,
		})),
	});

	const progressByCourseId = useMemo(() => {
		const map = {};
		courses.forEach((course, i) => {
			map[course.id] = progressQueries[i]?.data ?? {
				completedLessons: [],
				quizCompleted: false,
				progress: 0,
			};
		});
		return map;
	}, [courses, progressQueries]);

	// Format kompatybilny z useGamificationStats: { course_<id>: { completedLessons, quizCompleted } }
	const courseProgressForGamification = useMemo(() => {
		const map = {};
		courses.forEach(course => {
			const p = progressByCourseId[course.id];
			map[`course_${course.id}`] = {
				completedLessons: p?.completedLessons ?? [],
				quizCompleted: p?.quizCompleted ?? false,
			};
		});
		return map;
	}, [courses, progressByCourseId]);

	const isProgressLoading = progressQueries.some(q => q.isLoading);

	// useMemo — przelicza tylko gdy courses lub progress się zmienią
	const enrolledCourses = useMemo(
		() =>
			courses.map(course => ({
				...course,
				progress: progressByCourseId[course.id]?.progress ?? 0,
			})),
		[courses, progressByCourseId],
	);

	// useMemo — filtruje tylko gdy enrolledCourses lub filtry się zmienią
	const filteredCourses = useMemo(() => {
		const category = searchParams.get("category");
		const level = searchParams.get("level");
		const progress = searchParams.get("progress");
		const search = searchParams.get("search")?.toLowerCase();

		return enrolledCourses.filter(course => {
			if (category && course.category !== category) return false;
			if (level && course.level !== level) return false;
			if (progress === "Nierozpoczęte" && course.progress !== 0) return false;
			if (
				progress === "W trakcie" &&
				(course.progress === 0 || course.progress === 100)
			)
				return false;
			if (progress === "Ukończone" && course.progress !== 100) return false;
			if (
				search &&
				!course.title.toLowerCase().includes(search) &&
				!course.instructor?.toLowerCase().includes(search)
			)
				return false;
			return true;
		});
	}, [enrolledCourses, searchParams]);

	const coursePreviewData = useMemo(() => {
		const first = enrolledCourses[0];
		if (!first) return null;
		const completed = Math.round(
			((first.progress || 0) * first.lessonsCount) / 100,
		);
		return {
			...first,
			totalLessons: first.lessonsCount,
			completedLessons: completed,
			lastWatched: `Lekcja ${completed}: Kontynuuj naukę`,
		};
	}, [enrolledCourses]);

	// useCallback — stabilne referencje, CourseCard nie rerenderuje się przez zmianę funkcji
	const handleCourseClick = useCallback(
		courseId => {
			const course = courses.find(c => c.id === courseId);
			const next = new URLSearchParams(searchParams);
			next.set("modal", "course");
			next.set("courseId", courseId);
			navigate(`${location.pathname}?${next.toString()}`, {
				state: { course },
			});
		},
		[courses, searchParams, navigate, location.pathname],
	);

	const handleContinue = useCallback(
		courseId => navigate(`/course/${courseId}/watch`),
		[navigate],
	);

	if (isLoading || isProgressLoading) {
		return (
			<div className='flex items-center justify-center py-32'>
				<div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
			</div>
		);
	}

	return (
		<div className='container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 text-left'>
			<GamificationPanel
				courses={enrolledCourses}
				courseProgress={courseProgressForGamification}
			/>

			<h1 className='text-xl sm:text-2xl lg:text-3xl font-semibold pb-4 sm:pb-5 uppercase'>
				Kontynuuj
			</h1>
			<div className='lastCourse mb-8 sm:mb-10'>
				{coursePreviewData && (
					<CoursePreview {...coursePreviewData} onContinue={handleContinue} />
				)}
			</div>
			<h2 className='text-lg sm:text-xl lg:text-2xl font-semibold py-4 sm:py-5 uppercase'>
				Filtruj
			</h2>
			<FilterBar
				searchParams={searchParams}
				setSearchParams={setSearchParams}
			/>
			<div className='courseCard grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8 mt-6 sm:mt-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
				{filteredCourses.length > 0 ? (
					filteredCourses.map(course => (
						<CourseCard
							key={course.id}
							{...course}
							onCardClick={handleCourseClick}
							onContinue={handleContinue}
						/>
					))
				) : (
					<div className='col-span-full mt-8 text-center'>
						<p className='text-gray-500 text-lg'>
							Brak kursów spełniających wybrane kryteria.
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
