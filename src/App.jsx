import { lazy, Suspense } from "react";
import {
	BrowserRouter,
	Routes,
	Route,
	Navigate,
	Outlet,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { CourseProgressProvider } from "./context/CourseProgressContext";
import { PublicLayout, AuthLayout } from "@/components/layouts";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageLoader } from "@/components/PageLoader";

// Lazy-loaded pages — każda strona ładuje się tylko gdy jest potrzebna
const PublicMenu      = lazy(() => import("@/pages/PublicMenu").then(m => ({ default: m.PublicMenu })));
const Dashboard       = lazy(() => import("@/pages/Dashboard").then(m => ({ default: m.Dashboard })));
const CourseLibrary   = lazy(() => import("@/pages/CourseLibrary").then(m => ({ default: m.CourseLibrary })));
const AdminPanel      = lazy(() => import("@/pages/AdminPanel").then(m => ({ default: m.AdminPanel })));
const AuthorPanel     = lazy(() => import("@/pages/AuthorPanel").then(m => ({ default: m.AuthorPanel })));
const CourseEditor    = lazy(() => import("@/pages/CourseEditor").then(m => ({ default: m.CourseEditor })));
const CoursePreviewPage = lazy(() => import("@/pages/CoursePreviewPage").then(m => ({ default: m.CoursePreviewPage })));
const CoursePlayerPage  = lazy(() => import("@/pages/CoursePlayerPage").then(m => ({ default: m.CoursePlayerPage })));

// Wrapper łączący Suspense z ErrorBoundary dla każdej strony
function LazyPage({ children }) {
	return (
		<ErrorBoundary>
			<Suspense fallback={<PageLoader />}>
				{children}
			</Suspense>
		</ErrorBoundary>
	);
}

function App() {
	return (
		<CourseProgressProvider>
			<BrowserRouter>
				<Routes>
					{/* Strony publiczne */}
					<Route element={<PublicRoute />}>
						<Route element={<PublicLayout />}>
							<Route path="/" element={<LazyPage><PublicMenu /></LazyPage>} />
							<Route path="/login" element={<LazyPage><PublicMenu /></LazyPage>} />
							<Route path="/register" element={<LazyPage><PublicMenu /></LazyPage>} />
						</Route>
					</Route>

					{/* Strony chronione */}
					<Route element={<ProtectedRoute />}>
						<Route element={<AuthLayout />}>
							<Route path="/dashboard" element={<LazyPage><Dashboard /></LazyPage>} />
							<Route path="/library" element={<LazyPage><CourseLibrary /></LazyPage>} />
							<Route path="/admin" element={<LazyPage><AdminPanel /></LazyPage>} />
							<Route path="/author" element={<LazyPage><AuthorPanel /></LazyPage>} />
							<Route path="/author/courses/:courseId/edit" element={<LazyPage><CourseEditor /></LazyPage>} />
							<Route path="/author/courses/new" element={<LazyPage><CourseEditor /></LazyPage>} />
							<Route path="/author/courses/:courseId/preview" element={<LazyPage><CoursePreviewPage /></LazyPage>} />
							<Route path="/course/:courseId/watch" element={<LazyPage><CoursePlayerPage /></LazyPage>} />
						</Route>
					</Route>
				</Routes>
			</BrowserRouter>
		</CourseProgressProvider>
	);
}

function ProtectedRoute() {
	const { isAuthenticated, isLoading } = useAuth();

	if (isLoading) return <PageLoader />;
	return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicRoute() {
	const { isAuthenticated, isLoading } = useAuth();

	if (isLoading) return <PageLoader />;
	return !isAuthenticated ? <Outlet /> : <Navigate to="/dashboard" replace />;
}

export default App;