import { memo, useMemo, useCallback } from "react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Users, Star, BookOpen, PlayCircle, CheckCircle, Zap } from "lucide-react";

// Poza komponentem — nie tworzą się na nowo przy każdym renderze
const formatDuration = minutes => {
	const hours = Math.floor(minutes / 60);
	const mins = minutes % 60;
	return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

const formatStudents = count =>
	count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);

// memo — rerenderuje tylko gdy props się zmienią
export const CourseCard = memo(function CourseCard({
	id,
	title,
	description,
	thumbnail,
	instructor,
	instructorAvatar,
	duration,
	studentsCount,
	rating,
	reviewsCount,
	price,
	level,
	category,
	lessonsCount,
	isEnrolled = false,
	progress = 0,
	onCardClick,
	onContinue,
	className = "",
}) {
	// useCallback — stabilne referencje funkcji, nie powodują rerendera dzieci
	const handleClick = useCallback(() => onCardClick?.(id), [onCardClick, id]);
	const handleContinue = useCallback(e => { e.stopPropagation(); onContinue?.(id); }, [onContinue, id]);
	const handleViewMore = useCallback(e => { e.stopPropagation(); onCardClick?.(id); }, [onCardClick, id]);

	// useMemo — obliczenia pochodne tylko gdy zmienią się dane wejściowe
	const borderClass = useMemo(() => {
		if (progress === 0) return "border-2 border-blue-300";
		if (progress === 100) return "border-2 border-green-300";
		return "";
	}, [progress]);

	const formattedDuration = useMemo(
		() => duration ? formatDuration(duration) : null,
		[duration]
	);

	const formattedStudents = useMemo(
		() => studentsCount ? formatStudents(studentsCount) : null,
		[studentsCount]
	);

	const formattedReviews = useMemo(
		() => reviewsCount ? formatStudents(reviewsCount) : null,
		[reviewsCount]
	);

	return (
		<Card
			className={`group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${borderClass} ${className}`}
			onClick={handleClick}>
			{/* Thumbnail */}
			<div className="relative aspect-video w-full overflow-hidden bg-gray-100">
				{thumbnail ? (
					<img
						src={thumbnail}
						alt={title}
						className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
					/>
				) : (
					<div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
						<BookOpen className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
					</div>
				)}
				{formattedDuration && (
					<div className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
						{formattedDuration}
					</div>
				)}
				{level && (
					<Badge variant="secondary" className="absolute left-2 top-2 bg-white/90 backdrop-blur-sm text-xs sm:text-sm">
						{level}
					</Badge>
				)}
				{progress === 0 ? (
					<Badge className="absolute right-2 top-2 bg-blue-500 text-white text-xs sm:text-sm flex items-center gap-1">
						<Zap className="h-3 w-3" /> Nowy
					</Badge>
				) : progress === 100 ? (
					<Badge className="absolute right-2 top-2 bg-green-500 text-white text-xs sm:text-sm flex items-center gap-1">
						<CheckCircle className="h-3 w-3" /> Ukończone
					</Badge>
				) : null}
				{isEnrolled && progress > 0 && (
					<div className="absolute bottom-0 left-0 h-1 w-full bg-gray-300">
						<div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${progress}%` }} />
					</div>
				)}
			</div>

			{/* Content */}
			<div className="p-3 sm:p-4 lg:p-5 flex flex-col h-full">
				{category && (
					<div className="mb-2">
						<span className="inline-block rounded-full bg-blue-50 px-2 sm:px-3 py-1 text-xs font-medium text-blue-700">
							{category}
						</span>
					</div>
				)}
				<h3 className="mb-2 line-clamp-2 text-base sm:text-lg font-semibold text-gray-900 transition-colors group-hover:text-blue-600">
					{title}
				</h3>
				{description && (
					<p className="mb-3 line-clamp-2 text-xs sm:text-sm text-gray-600">
						{description}
					</p>
				)}
				{instructor && (
					<div className="mb-3 flex items-center gap-2">
						{instructorAvatar ? (
							<img src={instructorAvatar} alt={instructor} className="h-5 w-5 sm:h-6 sm:w-6 rounded-full object-cover" />
						) : (
							<div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-600">
								{instructor.charAt(0).toUpperCase()}
							</div>
						)}
						<span className="text-xs sm:text-sm text-gray-700">{instructor}</span>
					</div>
				)}
				<div className="mb-3 flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600">
					{rating && (
						<div className="flex items-center gap-1">
							<Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
							<span className="font-semibold">{rating.toFixed(1)}</span>
							{formattedReviews && <span className="text-gray-500">({formattedReviews})</span>}
						</div>
					)}
					{formattedStudents && (
						<div className="flex items-center gap-1">
							<Users className="h-3 w-3 sm:h-4 sm:w-4" />
							<span>{formattedStudents}</span>
						</div>
					)}
					{lessonsCount && (
						<div className="flex items-center gap-1">
							<PlayCircle className="h-3 w-3 sm:h-4 sm:w-4" />
							<span>{lessonsCount} lekcji</span>
						</div>
					)}
				</div>
				<div className="flex flex-col sm:flex-row items-end justify-between gap-3 sm:gap-2 border-t pt-3 mt-auto">
					<div>
						{price !== undefined && price !== null && (
							price === 0
								? <span className="text-base sm:text-lg font-bold text-green-600">Darmowy</span>
								: <span className="text-base sm:text-lg font-bold text-gray-900">{price} zł</span>
						)}
					</div>
					{isEnrolled ? (
						<Button size="sm" variant="outline_primary" className="w-full sm:w-auto text-xs sm:text-sm" onClick={handleContinue}>
							<PlayCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Kontynuuj
						</Button>
					) : (
						<Button size="sm" variant="outline" className="w-full sm:w-auto text-xs sm:text-sm" onClick={handleViewMore}>
							Zobacz więcej
						</Button>
					)}
				</div>
			</div>
		</Card>
	);
});