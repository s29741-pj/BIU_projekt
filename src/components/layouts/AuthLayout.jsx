import {
	Outlet,
	useLocation,
	useNavigate,
	useSearchParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui";
import { AuthenticatedHeader, Footer } from "@/components/elements";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Profile, Settings, Support } from "@/pages";
import { CourseDetailsModal } from "../elements/CourseDetailsModal";
import { coursesService } from "@/api/services";

export function AuthLayout() {
	const location = useLocation();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();

	const modalType = searchParams.get("modal");
	const courseId = searchParams.get("courseId");

	const showProfile = modalType === "profile";
	const showSettings = modalType === "settings";
	const showSupport = modalType === "support";
	const showCourse = modalType === "course";

	const isModalOpen = showProfile || showSettings || showSupport || showCourse;

	// Dane kursu zawsze świeże z API — location.state.course (przekazany przy
	// kliknięciu kafelka) służy tylko jako placeholder podczas pierwszego
	// ładowania, żeby modal nie migał pustym stanem.
	const { data: selectedCourse } = useQuery({
		queryKey: ["courses", courseId],
		queryFn: () => coursesService.getById(courseId).then(r => r.data),
		enabled: !!courseId && showCourse,
		initialData: location.state?.course,
	});

	const closeModal = () => {
		const newSearchParams = new URLSearchParams(searchParams);
		newSearchParams.delete("modal");
		newSearchParams.delete("courseId");
		const newSearch = newSearchParams.toString();
		navigate(
			`${location.pathname}${newSearch ? `?${newSearch}` : ""}`,
			{ replace: true, state: {} }, // Wyczyść też state
		);
	};

	return (
		<div className='min-h-screen bg-gradient-to-b from-white to-[var(--main-green)] flex flex-col'>
			<Toaster position='top-center' />
			<AuthenticatedHeader />

			<main
				key={location.pathname}
				className={`flex-1 animate-in fade-in-0 slide-in-from-bottom-2 duration-200 ${
					isModalOpen ? "opacity-50 pointer-events-none" : ""
				}`}>
				<Outlet />
			</main>

			{/* Profile Modal */}
			<Dialog open={showProfile} onOpenChange={open => !open && closeModal()}>
				<DialogContent className='max-w-2xl'>
					<Profile />
				</DialogContent>
			</Dialog>

			{/* Settings Modal */}
			<Dialog open={showSettings} onOpenChange={open => !open && closeModal()}>
				<DialogContent className='max-w-3xl'>
					<Settings />
				</DialogContent>
			</Dialog>

			{/* Support Modal */}
			<Dialog open={showSupport} onOpenChange={open => !open && closeModal()}>
				<DialogContent className='max-w-xl'>
					<Support />
				</DialogContent>
			</Dialog>

			{/* Course Details Modal */}
			<Dialog open={showCourse} onOpenChange={open => !open && closeModal()}>
				<DialogContent className='max-w-4xl max-h-[100vh] overflow-y-auto dialog-subtle-scrollbar'>
					<DialogHeader>
						<DialogTitle className='sr-only'>Szczegóły kursu</DialogTitle>
					</DialogHeader>
					{selectedCourse ? (
						<CourseDetailsModal course={selectedCourse} />
					) : (
						<div className='flex items-center justify-center py-12'>
							<div className='text-center'>
								<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4'></div>
								<p className='text-gray-600'>Ładowanie kursu...</p>
							</div>
						</div>
					)}
				</DialogContent>
			</Dialog>

			<Footer />
		</div>
	);
}
