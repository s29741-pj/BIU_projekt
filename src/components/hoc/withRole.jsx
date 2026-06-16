import { useAuthContext } from "@/hooks";

/**
 * Higher-Order Component — opakowuje komponent i sprawdza rolę użytkownika.
 * Jeśli użytkownik nie ma wymaganej roli, renderuje fallback lub null.
 *
 * @example
 * const AdminOnly = withRole(AdminPanel, ["admin"]);
 * const TeacherDashboard = withRole(AuthorPanel, ["admin", "instructor"]);
 */
export function withRole(WrappedComponent, allowedRoles = [], Fallback = null) {
	function WithRoleGuard(props) {
		const { user, isAuthenticated } = useAuthContext();

		if (!isAuthenticated || !user) return Fallback;

		const hasRole = allowedRoles.includes(user.role);
		if (!hasRole) return Fallback;

		return <WrappedComponent {...props} />;
	}

	// Czytelna nazwa w React DevTools
	WithRoleGuard.displayName = `withRole(${WrappedComponent.displayName ?? WrappedComponent.name ?? "Component"})`;

	return WithRoleGuard;
}
