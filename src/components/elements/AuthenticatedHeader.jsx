import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu.jsx";
import { ButtonGroup } from "../ui/button-group";
import { useAuthContext } from "@/hooks";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Button } from "../ui/button.jsx";
import logoText from "@/assets/logo_text.svg";
import avatar from "@/assets/avatar.jfif";

const ROLE_LABELS = {
	student: { label: "Student", color: "bg-blue-100 text-blue-700" },
	instructor: { label: "Instruktor", color: "bg-purple-100 text-purple-700" },
	admin: { label: "Administrator", color: "bg-red-100 text-red-700" },
};

export function AuthenticatedHeader() {
	const { user, logout } = useAuthContext();
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();

	const role = user?.role ?? "student";
	const roleInfo = ROLE_LABELS[role] ?? ROLE_LABELS.student;

	const isAdmin = role === "admin";
	const isInstructor = role === "instructor";
	const isStudent = role === "student";

	const openModal = modalName => {
		const next = new URLSearchParams(searchParams);
		next.set("modal", modalName);
		navigate(`${location.pathname}?${next.toString()}`);
	};

	const handleLogout = () => {
		logout();
		navigate("/");
	};

	const isActive = path => location.pathname === path;

	// Każda rola wraca na swój naturalny punkt wejścia po kliknięciu logo
	const logoHome = isAdmin ? "/admin" : isInstructor ? "/author" : "/dashboard";

	return (
		<div className='sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm'>
			<div className='header max-w-7xl flex flex-col lg:flex-row justify-start items-center px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 mx-auto lg:gap-0 w-full'>
				<div className='logo flex items-center justify-start w-full lg:w-auto'>
					<img
						className='logo cursor-pointer h-8 sm:h-10 w-auto flex-shrink-0'
						src={logoText}
						onClick={() => navigate(logoHome)}
						alt='LearNow'
					/>
				</div>
				<div className='menu flex flex-row items-center justify-center sm:justify-between w-full gap-3 sm:gap-4 lg:gap-30'>
					{/* Nawigacja górna — student widzi moje kursy/bibliotekę, instruktor tylko panel autora, admin nic */}
					{isStudent && (
						<div className='flex overflow-x-auto sm:overflow-visible scrollbar-hide w-full sm:w-auto'>
							<ButtonGroup>
								<Button
									variant={
										isActive("/dashboard")
											? "outline_border_active"
											: "outline_border"
									}
									onClick={() => navigate("/dashboard")}
									className='text-xs sm:text-sm whitespace-nowrap'>
									moje kursy
								</Button>
								<Button
									variant={
										isActive("/library")
											? "outline_border_active"
											: "outline_border"
									}
									onClick={() => navigate("/library")}
									className='text-xs sm:text-sm whitespace-nowrap'>
									biblioteka
								</Button>
							</ButtonGroup>
						</div>
					)}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<div className='relative cursor-pointer flex-shrink-0'>
								<Button variant='outline_primary' size='avatar'>
									<img
										className='h-10 w-10 sm:h-12 sm:w-12 lg:h-16 lg:w-16 rounded-full object-cover'
										src={user?.avatar ?? avatar}
										alt={user?.email}
									/>
								</Button>
								{/* Badge z rolą */}
								<span
									className={`absolute -bottom-1 -right-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${roleInfo.color}`}>
									{roleInfo.label}
								</span>
							</div>
						</DropdownMenuTrigger>
						<DropdownMenuContent className='w-56' align='end'>
							<DropdownMenuLabel>
								<div>
									{user?.firstName} {user?.lastName}
								</div>
								<div className='text-xs font-normal text-gray-500'>
									{user?.email}
								</div>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />

							{isAdmin && (
								// Admin trafia bezpośrednio na panel administratora
								<DropdownMenuGroup>
									<DropdownMenuItem onClick={() => navigate("/admin")}>
										Panel administratora
									</DropdownMenuItem>
								</DropdownMenuGroup>
							)}

							{isInstructor && (
								// Instruktor ma tylko panel autora + profil + pomoc — bez studenckich opcji
								<DropdownMenuGroup>
									<DropdownMenuItem onClick={() => navigate("/author")}>
										Panel autora
									</DropdownMenuItem>
									<DropdownMenuItem onClick={() => openModal("profile")}>
										Profil
									</DropdownMenuItem>
									<DropdownMenuItem onClick={() => openModal("support")}>
										Pomoc
									</DropdownMenuItem>
								</DropdownMenuGroup>
							)}

							{isStudent && (
								<DropdownMenuGroup>
									<DropdownMenuItem onClick={() => openModal("profile")}>
										Profil
									</DropdownMenuItem>
									<DropdownMenuItem onClick={() => navigate("/dashboard")}>
										Moje kursy
									</DropdownMenuItem>
									<DropdownMenuItem onClick={() => navigate("/library")}>
										Biblioteka kursów
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem onClick={() => openModal("support")}>
										Pomoc
									</DropdownMenuItem>
								</DropdownMenuGroup>
							)}

							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={handleLogout} className='text-red-600'>
								Wyloguj
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</div>
	);
}
