import { lazy, Suspense } from "react";
import {
	BrowserRouter,
	Routes,
	Route,
	Navigate,
	Outlet,
} from "react-router-dom";
import { useAuthContext } from "@/hooks";
import { PublicLayout, AuthLayout } from "@/components/layouts";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageLoader } from "@/components/PageLoader";

const PublicMenu = lazy(() =>
	import("@/pages/PublicMenu").then(m => ({ default: m.PublicMenu })),
);
const Dashboard = lazy(() =>
	import("@/pages/Dashboard").then(m => ({ default: m.Dashboard })),
);
const CourseLibrary = lazy(() =>
	import("@/pages/CourseLibrary").then(m => ({ default: m.CourseLibrary })),
);
const AdminPanel = lazy(() =>
	import("@/pages/AdminPanel").then(m => ({ default: m.AdminPanel })),
);
const AuthorPanel = lazy(() =>
	import("@/pages/AuthorPanel").then(m => ({ default: m.AuthorPanel })),
);
const CourseEditor = lazy(() =>
	import("@/pages/CourseEditor").then(m => ({ default: m.CourseEditor })),
);
const CoursePreviewPage = lazy(() =>
	import("@/pages/CoursePreviewPage").then(m => ({
		default: m.CoursePreviewPage,
	})),
);
const CoursePlayerPage = lazy(() =>
	import("@/pages/CoursePlayerPage").then(m => ({
		default: m.CoursePlayerPage,
	})),
);

function LazyPage({ children }) {
	return (
		<ErrorBoundary>
			<Suspense fallback={<PageLoader />}>{children}</Suspense>
		</ErrorBoundary>
	);
}

function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route element={<PublicRoute />}>
					<Route element={<PublicLayout />}>
						<Route
							path='/'
							element={
								<LazyPage>
									<PublicMenu />
								</LazyPage>
							}
						/>
						<Route
							path='/login'
							element={
								<LazyPage>
									<PublicMenu />
								</LazyPage>
							}
						/>
						<Route
							path='/register'
							element={
								<LazyPage>
									<PublicMenu />
								</LazyPage>
							}
						/>
					</Route>
				</Route>

				<Route element={<ProtectedRoute />}>
					<Route element={<AuthLayout />}>
						{/* Dostępne tylko dla studenta — instruktor i admin mają własne panele */}
						<Route element={<RoleRoute roles={["student"]} />}>
							<Route
								path='/dashboard'
								element={
									<LazyPage>
										<Dashboard />
									</LazyPage>
								}
							/>
							<Route
								path='/library'
								element={
									<LazyPage>
										<CourseLibrary />
									</LazyPage>
								}
							/>
						</Route>
						<Route
							path='/course/:courseId/watch'
							element={
								<LazyPage>
									<CoursePlayerPage />
								</LazyPage>
							}
						/>

						{/* Tylko admin */}
						<Route element={<RoleRoute roles={["admin"]} />}>
							<Route
								path='/admin'
								element={
									<LazyPage>
										<AdminPanel />
									</LazyPage>
								}
							/>
						</Route>

						<Route element={<RoleRoute roles={["admin", "instructor"]} />}>
							<Route
								path='/author'
								element={
									<LazyPage>
										<AuthorPanel />
									</LazyPage>
								}
							/>
							<Route
								path='/author/courses/:courseId/edit'
								element={
									<LazyPage>
										<CourseEditor />
									</LazyPage>
								}
							/>
							<Route
								path='/author/courses/new'
								element={
									<LazyPage>
										<CourseEditor />
									</LazyPage>
								}
							/>
							<Route
								path='/author/courses/:courseId/preview'
								element={
									<LazyPage>
										<CoursePreviewPage />
									</LazyPage>
								}
							/>
						</Route>
					</Route>
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

function ProtectedRoute() {
	const { isAuthenticated, isLoading } = useAuthContext();
	if (isLoading) return <PageLoader />;
	return isAuthenticated ? <Outlet /> : <Navigate to='/login' replace />;
}

// Każda rola ma swój naturalny punkt wejścia — admin i instructor nie
// powinni nigdy lądować na studenckim dashboardzie.
const ROLE_HOME = {
	admin: "/admin",
	instructor: "/author",
	student: "/dashboard",
};

function PublicRoute() {
	const { isAuthenticated, isLoading, user } = useAuthContext();
	if (isLoading) return <PageLoader />;
	if (isAuthenticated) {
		const home = ROLE_HOME[user?.role] ?? "/dashboard";
		return <Navigate to={home} replace />;
	}
	return <Outlet />;
}

// Guard sprawdzający rolę — przekierowuje na naturalny dla danej roli punkt wejścia
function RoleRoute({ roles }) {
	const { user, isLoading } = useAuthContext();
	if (isLoading) return <PageLoader />;
	if (roles.includes(user?.role)) return <Outlet />;
	const home = ROLE_HOME[user?.role] ?? "/dashboard";
	return <Navigate to={home} replace />;
}

export default App;
