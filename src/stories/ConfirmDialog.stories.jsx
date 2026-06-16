import { useState } from "react";
import { ConfirmDialog } from "@/components/portal/ConfirmDialog";
import { Button } from "@/components/ui/button";

export default {
	title: "Portal/ConfirmDialog",
	component: ConfirmDialog,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Dialog potwierdzenia renderowany przez React Portal. Obsługuje Escape i kliknięcie tła. Zastępuje natywny window.confirm().",
			},
		},
	},
};

function DialogWrapper({ variant, title, message, confirmLabel }) {
	const [open, setOpen] = useState(false);
	return (
		<div>
			<Button onClick={() => setOpen(true)}>Otwórz dialog</Button>
			<ConfirmDialog
				isOpen={open}
				variant={variant}
				title={title}
				message={message}
				confirmLabel={confirmLabel}
				onConfirm={() => {
					console.log("confirmed");
					setOpen(false);
				}}
				onCancel={() => setOpen(false)}
			/>
		</div>
	);
}

export const Niebezpieczny = {
	name: "Wariant danger (usuwanie)",
	render: () => (
		<DialogWrapper
			variant='danger'
			title='Usuń kurs'
			message='Czy na pewno chcesz usunąć ten kurs? Tej operacji nie można cofnąć i wszyscy studenci stracą dostęp.'
			confirmLabel='Usuń kurs'
		/>
	),
};

export const Ostrzegawczy = {
	name: "Wariant warning (potwierdzenie)",
	render: () => (
		<DialogWrapper
			variant='warning'
			title='Cofnij zatwierdzenie'
			message='Czy na pewno chcesz cofnąć zatwierdzenie tej notki społeczności? Wróci do zwykłego komentarza.'
			confirmLabel='Cofnij zatwierdzenie'
		/>
	),
};

export const Informacyjny = {
	name: "Wariant info",
	render: () => (
		<DialogWrapper
			variant='info'
			title='Wyloguj się'
			message='Zostaniesz wylogowany z aplikacji. Twoje dane zostaną zapisane.'
			confirmLabel='Wyloguj'
		/>
	),
};
