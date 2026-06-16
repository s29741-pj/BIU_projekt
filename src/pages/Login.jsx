import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuthContext } from "@/hooks";
import logo from "@/assets/logo.svg";
import googleIcon from "@/assets/google_icon.svg";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldSet,
	ItemMedia,
	Input,
	Button,
} from "@/components/ui";

export function Login() {
	const navigate = useNavigate();
	const { login } = useAuthContext();

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm({
		defaultValues: { email: "", password: "" },
	});

	const onSubmit = async ({ email, password }) => {
		const result = await login(email, password);
		if (result.success) navigate("/dashboard");
	};

	return (
		<div className='w-full flex flex-col items-center'>
			<ItemMedia variant='image_md'>
				<img src={logo} alt='Logo' />
			</ItemMedia>
			<div className='w-full h-full'>
				<form onSubmit={handleSubmit(onSubmit)}>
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
							<Field>
								<Button
									id='login'
									variant='outline_primary'
									type='submit'
									disabled={isSubmitting}>
									{isSubmitting ? "Logowanie..." : "Zaloguj"}
								</Button>
							</Field>
							<Field orientation='horizontal'>
								<Button
									variant='outline_icon'
									size='icon-rect'
									type='button'
									disabled={isSubmitting}>
									<img className='size-12' src={googleIcon} alt='Google' />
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
