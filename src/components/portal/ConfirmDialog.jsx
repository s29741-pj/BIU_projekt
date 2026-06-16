import { useEffect, useCallback } from "react";
import { Portal } from "./Portal";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Info, Trash2, X } from "lucide-react";

const VARIANT_CONFIG = {
	danger: {
		icon: Trash2,
		iconClass: "text-red-600 bg-red-100",
		confirmClass: "bg-red-600 hover:bg-red-700 text-white",
		confirmLabel: "Usuń",
	},
	warning: {
		icon: AlertTriangle,
		iconClass: "text-yellow-600 bg-yellow-100",
		confirmClass: "bg-yellow-600 hover:bg-yellow-700 text-white",
		confirmLabel: "Potwierdź",
	},
	info: {
		icon: Info,
		iconClass: "text-blue-600 bg-blue-100",
		confirmClass: "bg-blue-600 hover:bg-blue-700 text-white",
		confirmLabel: "OK",
	},
};

/**
 * Dialog potwierdzenia renderowany przez Portal.
 * Zastępuje natywny window.confirm() — blokuje interakcję z resztą UI
 * przez overlay, obsługuje Escape i kliknięcie tła.
 *
 * @example
 * <ConfirmDialog
 *   isOpen={showConfirm}
 *   title="Usuń kurs"
 *   message="Czy na pewno chcesz usunąć ten kurs? Tej operacji nie można cofnąć."
 *   variant="danger"
 *   confirmLabel="Usuń kurs"
 *   onConfirm={handleDelete}
 *   onCancel={() => setShowConfirm(false)}
 * />
 */
export function ConfirmDialog({
	isOpen,
	title,
	message,
	variant = "warning",
	confirmLabel,
	cancelLabel = "Anuluj",
	onConfirm,
	onCancel,
}) {
	const cfg = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.warning;
	const Icon = cfg.icon;

	// Zamknij przez Escape
	const handleKeyDown = useCallback(
		e => {
			if (e.key === "Escape") onCancel?.();
		},
		[onCancel]
	);

	useEffect(() => {
		if (!isOpen) return;
		document.addEventListener("keydown", handleKeyDown);
		// Zablokuj scroll body
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = "";
		};
	}, [isOpen, handleKeyDown]);

	if (!isOpen) return null;

	return (
		<Portal containerId="dialog-root">
			{/* Overlay */}
			<div
				className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4"
				onClick={e => { if (e.target === e.currentTarget) onCancel?.(); }}>

				{/* Panel */}
				<div
					role="alertdialog"
					aria-modal="true"
					aria-labelledby="confirm-title"
					aria-describedby="confirm-message"
					className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in-0 zoom-in-95 duration-150">

					{/* Nagłówek */}
					<div className="flex items-start justify-between mb-4">
						<div className="flex items-center gap-3">
							<div className={`p-2.5 rounded-lg ${cfg.iconClass}`}>
								<Icon className="h-5 w-5" />
							</div>
							<h2
								id="confirm-title"
								className="text-lg font-semibold text-gray-900">
								{title}
							</h2>
						</div>
						<button
							onClick={onCancel}
							className="text-gray-400 hover:text-gray-600 transition-colors ml-4">
							<X className="h-5 w-5" />
						</button>
					</div>

					{/* Treść */}
					<p
						id="confirm-message"
						className="text-sm text-gray-600 mb-6 leading-relaxed">
						{message}
					</p>

					{/* Przyciski */}
					<div className="flex gap-3 justify-end">
						<Button variant="outline" onClick={onCancel}>
							{cancelLabel}
						</Button>
						<Button
							className={cfg.confirmClass}
							onClick={onConfirm}>
							{confirmLabel ?? cfg.confirmLabel}
						</Button>
					</div>
				</div>
			</div>
		</Portal>
	);
}
