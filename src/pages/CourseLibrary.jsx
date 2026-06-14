import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CourseCard, FilterBar } from "@/components/elements";
import { coursesService } from "@/api/services";

export function CourseLibrary() {
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();

	const { data: courses = [], isLoading } = useQuery({
		queryKey: ["courses", "library"],
		queryFn: () => coursesService.getLibrary().then(r => r.data),
	});

	const filteredCourses = courses.filter(course => {
		const category = searchParams.get("category");
		const level = searchParams.get("level");
		if (category && course.category !== category) return false;
		if (level && course.level !== level) return false;
		return true;
	});

	const handleCourseClick = courseId => {
		const course = courses.find(c => c.id === courseId);
		const next = new URLSearchParams(searchParams);
		next.set("modal", "course");
		next.set("courseId", courseId);
		navigate(`${location.pathname}?${next.toString()}`, { state: { course } });
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-32">
				<div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
			</div>
		);
	}

	return (
		<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 text-left">
			<div className="mb-6 sm:mb-8 lg:mb-10">
				<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
					Biblioteka kursów
				</h1>
				<p className="text-base sm:text-lg text-gray-600">
					Odkryj ponad {courses.length} kursów i rozwijaj swoje umiejętności
				</p>
			</div>
			<div className="mb-6 sm:mb-8 lg:mb-10">
				<h2 className="text-lg sm:text-xl lg:text-2xl font-semibold py-4 sm:py-5 uppercase">
					Filtruj
				</h2>
				<FilterBar
					searchParams={searchParams}
					setSearchParams={setSearchParams}
					hideProgressFilter={true}
				/>
			</div>
			<div className="grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{filteredCourses.length > 0 ? (
					filteredCourses.map(course => (
						<CourseCard key={course.id} {...course} onCardClick={handleCourseClick} />
					))
				) : (
					<div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
						<p className="text-gray-500 text-lg">Nie znaleziono kursów spełniających kryteria.</p>
					</div>
				)}
			</div>
		</div>
	);
}
