import { useReducer, useEffect } from "react";
import { toast } from "sonner";
import { authService } from "@/api";
import { AuthContext } from "./AuthContext";

const initialState = {
	user: null,
	isAuthenticated: false,
	isLoading: true,
};

function authReducer(state, action) {
	switch (action.type) {
		case "AUTH_INIT":
			return { ...state, isLoading: false };
		case "LOGIN_SUCCESS":
			return { user: action.payload, isAuthenticated: true, isLoading: false };
		case "LOGOUT":
			return { user: null, isAuthenticated: false, isLoading: false };
		case "MOCK_LOGIN":
			return { user: action.payload, isAuthenticated: true, isLoading: false };
		default:
			return state;
	}
}

const isMockAuth = import.meta.env.VITE_MOCK_AUTH === "true";

// Rolę można zmienić przez VITE_MOCK_ROLE=admin|instructor|student w .env.local
const MOCK_USER = {
	id: 1,
	firstName: "Jan",
	lastName: "Kowalski",
	email: "jan@example.com",
	role: import.meta.env.VITE_MOCK_ROLE ?? "student",
	avatar: null,
};

export function AuthProvider({ children }) {
	const [state, dispatch] = useReducer(
		authReducer,
		isMockAuth
			? { user: MOCK_USER, isAuthenticated: true, isLoading: false }
			: initialState,
	);

	useEffect(() => {
		if (isMockAuth) return;
		const token = localStorage.getItem("accessToken");
		dispatch({ type: token ? "LOGIN_SUCCESS" : "AUTH_INIT", payload: null });
	}, []);

	const login = async (email, password) => {
		if (isMockAuth) {
			dispatch({ type: "MOCK_LOGIN", payload: { ...MOCK_USER, email } });
			toast.success("Zalogowano (tryb deweloperski)");
			return { success: true };
		}
		try {
			const { data } = await authService.login(email, password);
			localStorage.setItem("accessToken", data.accessToken);
			dispatch({ type: "LOGIN_SUCCESS", payload: data.user ?? null });
			toast.success("Zalogowano pomyślnie");
			return { success: true };
		} catch (error) {
			toast.error(
				"Błąd logowania: " + (error.response?.data?.message ?? error.message),
			);
			return { success: false, error };
		}
	};

	const register = async userData => {
		if (isMockAuth) {
			toast.success(`Zarejestrowano (tryb deweloperski): ${userData.email}`);
			return { success: true };
		}
		try {
			const { data } = await authService.register(userData);
			if (data.success) {
				toast.success(
					`Wysłano e-mail weryfikacyjny na adres ${userData.email}`,
				);
				return { success: true };
			}
		} catch (error) {
			toast.error(
				"Błąd rejestracji: " + (error.response?.data?.message ?? error.message),
			);
			return { success: false, error };
		}
	};

	const logout = () => {
		if (isMockAuth) {
			toast.info("Wylogowanie niedostępne w trybie deweloperskim");
			return;
		}
		localStorage.removeItem("accessToken");
		dispatch({ type: "LOGOUT" });
		toast.success("Wylogowano pomyślnie");
	};

	return (
		<AuthContext.Provider value={{ ...state, login, register, logout }}>
			{children}
		</AuthContext.Provider>
	);
}
