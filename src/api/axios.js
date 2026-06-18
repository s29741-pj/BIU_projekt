import axios from "axios";


let accessToken = null;

export function setAccessToken(token) {
	accessToken = token;
}

export function getAccessToken() {
	return accessToken;
}

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
	withCredentials: true, // wysyła cookie refreshToken przy każdym requeście
	headers: {
		"Content-Type": "application/json",
	},
});

// Automatyczne dodawanie tokena do każdego requesta
api.interceptors.request.use(config => {
	if (accessToken) {
		config.headers.Authorization = `Bearer ${accessToken}`;
	}
	return config;
});

// Przy 401 próbujemy raz odświeżyć token i powtórzyć request.
// refreshPromise zapobiega wielu równoległym wywołaniom /auth/refresh.
let refreshPromise = null;

api.interceptors.response.use(
	response => response,
	async error => {
		const { config, response } = error;

		const isAuthEndpoint = config?.url?.includes("/auth/");
		if (response?.status !== 401 || isAuthEndpoint || config._retried) {
			return Promise.reject(error);
		}

		config._retried = true;

		try {
			if (!refreshPromise) {
				refreshPromise = api.post("/auth/refresh").finally(() => {
					refreshPromise = null;
				});
			}
			const { data } = await refreshPromise;
			setAccessToken(data.accessToken);
			config.headers.Authorization = `Bearer ${data.accessToken}`;
			return api(config);
		} catch (refreshError) {
			setAccessToken(null);
			window.location.href = "/login";
			return Promise.reject(refreshError);
		}
	}
);

export default api;
