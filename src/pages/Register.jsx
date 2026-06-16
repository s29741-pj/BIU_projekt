import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuthContext } from "@/hooks";
import logo from "@/assets/logo.svg";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldSet,
	ItemMedia,
	Input,
	Button,
} from "@/components/ui";

export function Register() {
	const navigate = useNavigate();
	const { register: registerUser } = useAuthContext();

	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, isSubmitting },
	} = useForm({
		defaultValues: {
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			passwordRepeat: "",
		},
	});

	// watch("password") daje aktualną wartość do walidacji potwierdzenia
	const password = watch("password");

	const onSubmit = async ({ firstName, lastName, email, password }) => {
		const result = await registerUser({ firstName, lastName, email, password });
		if (result?.success) navigate("/");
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
									id='name'
									type='text'
									placeholder='imię'
									disabled={isSubmitting}
									{...register("firstName", {
										required: "Podaj imię",
										minLength: {
											value: 2,
											message: "Imię musi mieć co najmniej 2 znaki",
										},
									})}
								/>
								{errors.firstName && (
									<FieldError>{errors.firstName.message}</FieldError>
								)}
							</Field>
							<Field>
								<Input
									id='surname'
									type='text'
									placeholder='nazwisko'
									disabled={isSubmitting}
									{...register("lastName", {
										required: "Podaj nazwisko",
										minLength: {
											value: 2,
											message: "Nazwisko musi mieć co najmniej 2 znaki",
										},
									})}
								/>
								{errors.lastName && (
									<FieldError>{errors.lastName.message}</FieldError>
								)}
							</Field>
							<Field>
								<Input
									id='email'
									type='email'
									placeholder='email'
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
								<Input
									id='password_repeat'
									type='password'
									placeholder='potwierdź hasło'
									disabled={isSubmitting}
									{...register("passwordRepeat", {
										required: "Potwierdź hasło",
										validate: value =>
											value === password || "Hasła nie są zgodne",
									})}
								/>
								{errors.passwordRepeat && (
									<FieldError>{errors.passwordRepeat.message}</FieldError>
								)}
							</Field>
							<Field>
								<Button
									id='register_submit'
									variant='outline_primary'
									type='submit'
									disabled={isSubmitting}>
									{isSubmitting ? "Rejestrowanie..." : "Zarejestruj"}
								</Button>
							</Field>
						</FieldSet>
					</FieldGroup>
				</form>
			</div>
		</div>
	);
}
