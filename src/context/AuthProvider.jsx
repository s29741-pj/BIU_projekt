import { useReducer, useEffect } from "react";
import { toast } from "sonner";
import { authService } from "@/api";
import { setAccessToken } from "@/api/axios";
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
		case "UPDATE_USER":
			return { ...state, user: { ...state.user, ...action.payload } };
		case "LOGOUT":
			return { user: null, isAuthenticated: false, isLoading: false };
		default:
			return state;
	}
}

export function AuthProvider({ children }) {
	const [state, dispatch] = useReducer(authReducer, initialState);

	// Przy starcie aplikacji próbujemy odzyskać sesję przez refresh token
	// (httpOnly cookie, niewidoczne dla JS — backend je odczytuje samodzielnie).
	useEffect(() => {
		(async () => {
			try {
				const { data } = await authService.refresh();
				setAccessToken(data.accessToken);
				dispatch({ type: "LOGIN_SUCCESS", payload: data.user });
			} catch {
				setAccessToken(null);
				dispatch({ type: "AUTH_INIT" });
			}
		})();
	}, []);

	const login = async (email, password) => {
		try {
			const { data } = await authService.login(email, password);
			setAccessToken(data.accessToken);
			dispatch({ type: "LOGIN_SUCCESS", payload: data.user });
			toast.success("Zalogowano pomyślnie");
			return { success: true, user: data.user };
		} catch (error) {
			toast.error(
				"Błąd logowania: " + (error.response?.data?.message ?? error.message),
			);
			return { success: false, error };
		}
	};

	const register = async userData => {
		try {
			const { data } = await authService.register(userData);
			if (data.success) {
				toast.success(
					`Konto utworzone! Możesz się teraz zalogować jako ${userData.email}`,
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

	const logout = async () => {
		try {
			await authService.logout();
		} catch {
			// nawet jeśli request się nie powiedzie, czyścimy stan lokalnie
		}
		setAccessToken(null);
		dispatch({ type: "LOGOUT" });
		toast.success("Wylogowano pomyślnie");
	};

	// Edycja profilu (imię, nazwisko) — aktualizuje też kontekst, żeby header
	// i inne miejsca pokazujące dane usera odświeżyły się natychmiast.
	const updateProfile = async profileData => {
		try {
			const { data } = await authService.updateProfile(profileData);
			dispatch({ type: "UPDATE_USER", payload: data });
			return { success: true, user: data };
		} catch (error) {
			return { success: false, error };
		}
	};

	const changePassword = async (currentPassword, newPassword) => {
		try {
			await authService.changePassword(currentPassword, newPassword);
			return { success: true };
		} catch (error) {
			return { success: false, error };
		}
	};

	return (
		<AuthContext.Provider
			value={{
				...state,
				login,
				register,
				logout,
				updateProfile,
				changePassword,
			}}>
			{children}
		</AuthContext.Provider>
	);
}
