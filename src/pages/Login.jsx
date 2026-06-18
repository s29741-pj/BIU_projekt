import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuthContext } from "@/hooks";
import { TwoFactorAuth } from "@/components/auth";
import { authService } from "@/api/services";
import logo from "@/assets/logo.svg";
import { toast } from "sonner";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldSet,
	ItemMedia,
	Input,
	Button,
} from "@/components/ui";

// Użytkownicy z włączonym 2FA (email → boolean)
const USERS_WITH_2FA = new Set(["admin@example.com", "jan@example.com"]);

// Każda rola ma swój naturalny punkt wejścia po zalogowaniu —
// admin nie potrzebuje widzieć studenckiego dashboardu.
const ROLE_REDIRECTS = {
	admin: "/admin",
	instructor: "/author",
	student: "/dashboard",
};

function getRedirectPath(role) {
	return ROLE_REDIRECTS[role] ?? "/dashboard";
}

export function Login() {
	const navigate = useNavigate();
	const { login } = useAuthContext();
	const [pending2FA, setPending2FA] = useState(null); // { email, role } oczekujące na weryfikację 2FA
	const [view, setView] = useState("login"); // login | forgot | reset-sent

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm({ defaultValues: { email: "", password: "" } });

	const {
		register: registerForgot,
		handleSubmit: handleForgotSubmit,
		formState: { errors: forgotErrors, isSubmitting: isSendingReset },
	} = useForm({ defaultValues: { email: "" } });

	// Logowanie e-mailem — sprawdź czy wymaga 2FA
	const onEmailSubmit = async ({ email, password }) => {
		const result = await login(email, password);
		if (!result.success) return;

		if (USERS_WITH_2FA.has(email)) {
			// Cofnij zalogowanie i pokaż 2FA
			setPending2FA({ email, role: result.user.role });
		} else {
			navigate(getRedirectPath(result.user.role));
		}
	};

	// Po udanej weryfikacji 2FA
	const handle2FASuccess = () => {
		const role = pending2FA?.role;
		setPending2FA(null);
		navigate(getRedirectPath(role));
	};

	// Wyślij link/token resetu hasła
	const onForgotSubmit = async ({ email }) => {
		try {
			await authService.forgotPassword(email);
			setView("reset-sent");
		} catch (error) {
			toast.error(
				"Nie udało się wysłać żądania: " +
					(error.response?.data?.message ?? error.message),
			);
		}
	};

	// Ekran 2FA
	if (pending2FA) {
		return (
			<TwoFactorAuth
				email={pending2FA.email}
				onSuccess={handle2FASuccess}
				onCancel={() => setPending2FA(null)}
			/>
		);
	}

	// Ekran potwierdzenia wysłania resetu
	if (view === "reset-sent") {
		return (
			<div className='w-full flex flex-col items-center gap-4 text-center'>
				<ItemMedia variant='image_md'>
					<img src={logo} alt='Logo' />
				</ItemMedia>
				<h2 className='text-lg font-semibold text-gray-900'>
					Sprawdź swoją skrzynkę
				</h2>
				<p className='text-sm text-gray-600 max-w-sm'>
					Jeśli podany adres e-mail istnieje w naszym systemie, wysłaliśmy na
					niego instrukcję resetowania hasła. Link jest aktywny 30 minut.
				</p>
				<Button
					variant='outline'
					type='button'
					onClick={() => setView("login")}>
					Wróć do logowania
				</Button>
			</div>
		);
	}

	// Ekran "zapomniałem hasła"
	if (view === "forgot") {
		return (
			<div className='w-full flex flex-col items-center gap-4'>
				<ItemMedia variant='image_md'>
					<img src={logo} alt='Logo' />
				</ItemMedia>
				<h2 className='text-lg font-semibold text-gray-900'>
					Resetowanie hasła
				</h2>
				<p className='text-sm text-gray-500 text-center'>
					Podaj adres e-mail przypisany do konta — wyślemy instrukcję resetu
					hasła.
				</p>
				<form onSubmit={handleForgotSubmit(onForgotSubmit)} className='w-full'>
					<FieldGroup>
						<FieldSet>
							<Field>
								<Input
									type='email'
									placeholder='twój@email.com'
									disabled={isSendingReset}
									{...registerForgot("email", {
										required: "Podaj adres e-mail",
										pattern: {
											value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
											message: "Nieprawidłowy adres e-mail",
										},
									})}
								/>
								{forgotErrors.email && (
									<FieldError>{forgotErrors.email.message}</FieldError>
								)}
							</Field>
							<Field>
								<Button
									variant='outline_primary'
									type='submit'
									disabled={isSendingReset}>
									{isSendingReset ? "Wysyłanie..." : "Wyślij instrukcję resetu"}
								</Button>
							</Field>
							<Field>
								<Button
									variant='outline'
									type='button'
									onClick={() => setView("login")}>
									Wróć do logowania
								</Button>
							</Field>
						</FieldSet>
					</FieldGroup>
				</form>
			</div>
		);
	}

	return (
		<div className='w-full flex flex-col items-center'>
			<ItemMedia variant='image_md'>
				<img src={logo} alt='Logo' />
			</ItemMedia>

			<div className='w-full mt-4'>
				<form onSubmit={handleSubmit(onEmailSubmit)}>
					<FieldGroup className='h-4/5 justify-between'>
						<FieldSet>
							<Field>
								<Input
									id='username'
									type='email'
									placeholder='login'
									disabled={isSubmitting}
									{...register("email", {
										required: "Podaj adres e-mail",
										pattern: {
											value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
											message: "Nieprawidłowy adres e-mail",
										},
									})}
								/>
								{errors.email && (
									<FieldError>{errors.email.message}</FieldError>
								)}
							</Field>
							<Field>
								<Input
									id='password'
									type='password'
									placeholder='hasło'
									disabled={isSubmitting}
									{...register("password", {
										required: "Podaj hasło",
										minLength: {
											value: 6,
											message: "Hasło musi mieć co najmniej 6 znaków",
										},
									})}
								/>
								{errors.password && (
									<FieldError>{errors.password.message}</FieldError>
								)}
							</Field>
							<div className='text-right'>
								<button
									type='button'
									onClick={() => setView("forgot")}
									className='text-xs text-blue-600 hover:text-blue-700 hover:underline'>
									Zapomniałeś hasła?
								</button>
							</div>
							<Field>
								<Button
									id='login'
									variant='outline_primary'
									type='submit'
									disabled={isSubmitting}>
									{isSubmitting ? "Logowanie..." : "Zaloguj"}
								</Button>
							</Field>
						</FieldSet>
						<Field>
							<Button
								id='register'
								variant='outline'
								type='button'
								onClick={() => navigate("/register")}>
								Rejestracja
							</Button>
						</Field>
					</FieldGroup>
				</form>
			</div>
		</div>
	);
}
