import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// Edycja danych użytkownika przez admina. Backend (PUT /admin/users/:id)
// obsługuje tylko firstName, lastName i role — nie ma kolumny "status" w bazie,
// i admin nie resetuje hasła tym formularzem (wymagałoby dedykowanego,
// bezpiecznego endpointu z wymuszoną zmianą hasła przy następnym logowaniu).
export function UserFormModal({ isOpen, onClose, user = null, onSave }) {
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		role: "student",
	});

	const [isSaving, setIsSaving] = useState(false);

	// Załaduj dane użytkownika do edycji — rozbij "Imię Nazwisko" na pola
	useEffect(() => {
		if (user) {
			const [firstName = "", ...rest] = (user.name || "").split(" ");
			setFormData({
				firstName,
				lastName: rest.join(" "),
				role: user.role || "student",
			});
		}
	}, [user, isOpen]);

	const handleChange = e => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async e => {
		e.preventDefault();

		if (!formData.firstName.trim()) {
			toast.error("Wpisz imię");
			return;
		}
		if (!formData.lastName.trim()) {
			toast.error("Wpisz nazwisko");
			return;
		}

		setIsSaving(true);
		try {
			// Zapis delegowany do AdminPanel (prawdziwa mutacja PUT /admin/users/:id) —
			// modal sam nie woła API, tylko zbiera dane i czeka na wynik.
			await onSave?.(formData);
			onClose();
		} catch {
			// błąd jest już obsłużony i pokazany przez mutację w AdminPanel
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='max-w-md'>
				<DialogHeader>
					<DialogTitle>Edytuj użytkownika</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className='space-y-4'>
					{/* Email — informacyjnie, nieedytowalny (zmiana wymaga weryfikacji) */}
					{user?.email && (
						<div className='space-y-2'>
							<Label>Email</Label>
							<Input type='email' value={user.email} disabled />
							<p className='text-xs text-gray-500'>
								Zmiana adresu e-mail nie jest obecnie wspierana
							</p>
						</div>
					)}

					{/* Imię */}
					<div className='space-y-2'>
						<Label htmlFor='firstName'>Imię *</Label>
						<Input
							id='firstName'
							name='firstName'
							type='text'
							placeholder='Jan'
							value={formData.firstName}
							onChange={handleChange}
							required
						/>
					</div>

					{/* Nazwisko */}
					<div className='space-y-2'>
						<Label htmlFor='lastName'>Nazwisko *</Label>
						<Input
							id='lastName'
							name='lastName'
							type='text'
							placeholder='Kowalski'
							value={formData.lastName}
							onChange={handleChange}
							required
						/>
					</div>

					{/* Rola */}
					<div className='space-y-2'>
						<Label htmlFor='role'>Rola</Label>
						<select
							id='role'
							name='role'
							value={formData.role}
							onChange={handleChange}
							className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'>
							<option value='student'>Student</option>
							<option value='instructor'>Instruktor</option>
							<option value='admin'>Administrator</option>
						</select>
						<p className='text-xs text-gray-500'>
							Student: dostęp do kursów | Instruktor: może tworzyć kursy |
							Admin: pełen dostęp
						</p>
					</div>

					<DialogFooter>
						<Button
							type='submit'
							disabled={isSaving}
							variant='outline_border'
							size='md'>
							{isSaving ? (
								<>
									<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2' />
									Zapisywanie...
								</>
							) : (
								"Zaktualizuj"
							)}
						</Button>
						<Button
							type='button'
							variant='outline_border'
							onClick={onClose}
							disabled={isSaving}
							size='md'>
							Anuluj
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
