import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import "./index.css";
import "./App.css";
import "./styles/main.scss";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthProvider.jsx";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 5, // dane świeże przez 5 minut
			retry: 1,
		},
	},
});

async function bootstrap() {
	if (import.meta.env.DEV) {
		const { worker } = await import("./mocks/browser");
		await worker.start({
			onUnhandledRequest: "warn",
		});
	}

	createRoot(document.getElementById("root")).render(
		<StrictMode>
			<QueryClientProvider client={queryClient}>
				<AuthProvider>
					<App />
				</AuthProvider>
				<ReactQueryDevtools initialIsOpen={false} />
			</QueryClientProvider>
		</StrictMode>,
	);
}

bootstrap();
