import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Login } from "@/pages/Login";

// Mock useAuthContext
const mockLogin = vi.fn();
vi.mock("@/hooks", () => ({
	useAuthContext: () => ({
		login: mockLogin,
		isAuthenticated: false,
	}),
}));

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async importOriginal => {
	const actual = await importOriginal();
	return { ...actual, useNavigate: () => mockNavigate };
});

function renderLogin() {
	return render(
		<MemoryRouter>
			<Login />
		</MemoryRouter>
	);
}

describe("Login", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("renderuje formularz logowania", () => {
		renderLogin();
		expect(screen.getByPlaceholderText("login")).toBeInTheDocument();
		expect(screen.getByPlaceholderText("hasło")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /zaloguj/i })).toBeInTheDocument();
	});

	it("pokazuje błąd walidacji gdy e-mail jest pusty", async () => {
		const user = userEvent.setup();
		renderLogin();

		await user.click(screen.getByRole("button", { name: /zaloguj/i }));

		await waitFor(() => {
			expect(screen.getByText(/podaj adres e-mail/i)).toBeInTheDocument();
		});
	});

	it("pokazuje błąd walidacji dla nieprawidłowego e-maila", async () => {
		const user = userEvent.setup();
		renderLogin();

		// Najpierw klikamy submit żeby trigger walidację
		await user.click(screen.getByRole("button", { name: /zaloguj/i }));
		// Potem wpisujemy nieprawidłowy e-mail
		await user.type(screen.getByPlaceholderText("login"), "nieprawidlowy");
		await user.tab(); // blur triggeruje walidację pola

		await waitFor(() => {
			expect(screen.getByText(/nieprawidłowy adres e-mail/i)).toBeInTheDocument();
		});
	});

	it("pokazuje błąd gdy hasło jest za krótkie", async () => {
		const user = userEvent.setup();
		renderLogin();

		await user.type(screen.getByPlaceholderText("login"), "jan@example.com");
		await user.type(screen.getByPlaceholderText("hasło"), "abc");
		await user.click(screen.getByRole("button", { name: /zaloguj/i }));

		await waitFor(() => {
			expect(screen.getByText(/co najmniej 6 znaków/i)).toBeInTheDocument();
		});
	});

	it("wywołuje login z poprawnymi danymi", async () => {
		const user = userEvent.setup();
		mockLogin.mockResolvedValue({ success: true });
		renderLogin();

		await user.type(screen.getByPlaceholderText("login"), "jan@example.com");
		await user.type(screen.getByPlaceholderText("hasło"), "haslo123");
		await user.click(screen.getByRole("button", { name: /zaloguj/i }));

		await waitFor(() => {
			expect(mockLogin).toHaveBeenCalledWith("jan@example.com", "haslo123");
		});
	});

	it("przekierowuje na dashboard po udanym logowaniu", async () => {
		const user = userEvent.setup();
		mockLogin.mockResolvedValue({ success: true });
		renderLogin();

		await user.type(screen.getByPlaceholderText("login"), "jan@example.com");
		await user.type(screen.getByPlaceholderText("hasło"), "haslo123");
		await user.click(screen.getByRole("button", { name: /zaloguj/i }));

		await waitFor(() => {
			expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
		});
	});
});
