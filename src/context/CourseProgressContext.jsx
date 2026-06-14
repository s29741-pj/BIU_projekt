import { createContext, useCallback } from "react";
import { useLocalStorage } from "@/hooks";

const CourseProgressContext = createContext(null);

export function CourseProgressProvider({ children }) {
	const [courseProgress, setCourseProgress] = useLocalStorage(
		"courseProgress",
		{},
	);

	const markLessonAsCompleted = useCallback(
		(courseId, lessonId) => {
			setCourseProgress(prev => {
				const courseKey = `course_${courseId}`;
				const current = prev[courseKey] || {
					completedLessons: [],
					quizCompleted: false,
				};
				return {
					...prev,
					[courseKey]: {
						...current,
						completedLessons: [
							...new Set([...current.completedLessons, lessonId]),
						],
					},
				};
			});
		},
		[setCourseProgress],
	);

	const markQuizAsCompleted = useCallback(
		courseId => {
			setCourseProgress(prev => {
				const courseKey = `course_${courseId}`;
				const current = prev[courseKey] || {
					completedLessons: [],
					quizCompleted: false,
				};
				return {
					...prev,
					[courseKey]: { ...current, quizCompleted: true },
				};
			});
		},
		[setCourseProgress],
	);

	const getCourseProgress = useCallback(
		(courseId, totalLessons) => {
			const course = courseProgress[`course_${courseId}`];
			if (!course) return 0;

			const nonQuizLessons = totalLessons - 1;
			if (nonQuizLessons === 0) return 0;

			const completedNonQuiz = course.completedLessons.filter(
				id => !id.toString().endsWith("5"),
			).length;

			return Math.round((completedNonQuiz / nonQuizLessons) * 100);
		},
		[courseProgress],
	);

	const isQuizCompleted = useCallback(
		courseId => courseProgress[`course_${courseId}`]?.quizCompleted ?? false,
		[courseProgress],
	);

	return (
		<CourseProgressContext.Provider
			value={{
				courseProgress,
				markLessonAsCompleted,
				markQuizAsCompleted,
				getCourseProgress,
				isQuizCompleted,
			}}>
			{children}
		</CourseProgressContext.Provider>
	);
}

export { CourseProgressContext };
