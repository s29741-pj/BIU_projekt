import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
	CoursePreview,
	CourseCard,
	FilterBar,
	GamificationPanel,
} from "@/components/elements";
import { coursesService } from "@/api/services";
import { useCourseProgress } from "@/hooks";

export function Dashboard() {
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();
	const { getCourseProgress, courseProgress } = useCourseProgress();

	const { data: courses = [], isLoading } = useQuery({
		queryKey: ["courses", "enrolled"],
		queryFn: () => coursesService.getEnrolled().then(r => r.data),
	});

	const enrolledCourses = courses.map(course => ({
		...course,
		progress: getCourseProgress(course.id, course.lessonsCount),
	}));

	const filteredCourses = enrolledCourses.filter(course => {
		const category = searchParams.get("category");
		const level = searchParams.get("level");
		const progress = searchParams.get("progress");

		if (category && course.category !== category) return false;
		if (level && course.level !== level) return false;
		if (progress === "Nierozpoczęte" && course.progress !== 0) return false;
		if (
			progress === "W trakcie" &&
			(course.progress === 0 || course.progress === 100)
		)
			return false;
		if (progress === "Ukończone" && course.progress !== 100) return false;
		return true;
	});

	const coursePreviewData = enrolledCourses[0]
		? {
				...enrolledCourses[0],
				totalLessons: enrolledCourses[0].lessonsCount,
				completedLessons: Math.round(
					((enrolledCourses[0].progress || 0) *
						enrolledCourses[0].lessonsCount) /
						100,
				),
				lastWatched: `Lekcja ${Math.round(
					((enrolledCourses[0].progress || 0) *
						enrolledCourses[0].lessonsCount) /
						100,
				)}: Kontynuuj naukę`,
			}
		: null;

	const handleCourseClick = courseId => {
		const course = courses.find(c => c.id === courseId);
		const next = new URLSearchParams(searchParams);
		next.set("modal", "course");
		next.set("courseId", courseId);
		navigate(`${location.pathname}?${next.toString()}`, { state: { course } });
	};

	const handleContinue = courseId => navigate(`/course/${courseId}/watch`);

	if (isLoading) {
		return (
			<div className='flex items-center justify-center py-32'>
				<div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
			</div>
		);
	}

	return (
		<div className='container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 text-left'>
			{/* Panel gamifikacji */}
			<GamificationPanel
				courses={enrolledCourses}
				courseProgress={courseProgress}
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
