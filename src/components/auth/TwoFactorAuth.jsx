import { useState, useRef, useEffect, useCallback } from "react";
import { Shield, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks";
import logo from "@/assets/logo.svg";

// Mockowy kod 2FA — w prawdziwej aplikacji generowany przez TOTP (RFC 6238)
const MOCK_2FA_CODE = "123456";

export function TwoFactorAuth({ email, onSuccess, onCancel }) {
	const [digits, setDigits] = useState(Array(6).fill(""));
	const [error, setError] = useState("");
	const [isVerifying, setIsVerifying] = useState(false);
	const inputRefs = useRef([]);

	const handleExpire = useCallback(() => {
		setError("Czas weryfikacji minął. Zaloguj się ponownie.");
	}, []);

	const { secondsLeft, format, reset } = useCountdown(120, handleExpire);

	useEffect(() => {
		inputRefs.current[0]?.focus();
	}, []);

	const handleDigitChange = (index, value) => {
		if (!/^\d?$/.test(value)) return;

		const newDigits = [...digits];
		newDigits[index] = value;
		setDigits(newDigits);
		setError("");

		// Przejdź do następnego pola
		if (value && index < 5) {
			inputRefs.current[index + 1]?.focus();
		}

		// Auto-submit gdy wszystkie cyfry wpisane
		if (value && index === 5) {
			const code = [...newDigits.slice(0, 5), value].join("");
			if (code.length === 6) verifyCode(code);
		}
	};

	const handleKeyDown = (index, e) => {
		if (e.key === "Backspace" && !digits[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
		if (e.key === "ArrowLeft" && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
		if (e.key === "ArrowRight" && index < 5) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	const handlePaste = e => {
		const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
		if (pasted.length === 6) {
			setDigits(pasted.split(""));
			verifyCode(pasted);
		}
	};

	const verifyCode = async code => {
		if (secondsLeft === 0) return;
		setIsVerifying(true);
		await new Promise(r => setTimeout(r, 600)); // symulacja weryfikacji

		if (code === MOCK_2FA_CODE) {
			onSuccess();
		} else {
			setError("Nieprawidłowy kod. Spróbuj ponownie.");
			setDigits(Array(6).fill(""));
			inputRefs.current[0]?.focus();
		}
		setIsVerifying(false);
	};

	const handleResend = () => {
		reset();
		setError("");
		setDigits(Array(6).fill(""));
		inputRefs.current[0]?.focus();
	};

	return (
		<div className="w-full flex flex-col items-center gap-6 py-4">
			<img src={logo} alt="Logo" className="h-10 w-auto" />

			<div className="flex flex-col items-center gap-2 text-center">
				<div className="p-3 rounded-full bg-blue-100">
					<Shield className="h-7 w-7 text-blue-600" />
				</div>
				<h2 className="text-xl font-semibold text-gray-900">Weryfikacja dwuskładnikowa</h2>
				<p className="text-sm text-gray-500 max-w-xs">
					Wprowadź 6-cyfrowy kod z aplikacji uwierzytelniającej powiązanej z <strong>{email}</strong>
				</p>
				<p className="text-xs text-gray-400 mt-1">
					(tryb demo: wpisz <strong>123456</strong>)
				</p>
			</div>

			{/* Pola na cyfry */}
			<div className="flex gap-2" onPaste={handlePaste}>
				{digits.map((digit, i) => (
					<input
						key={i}
						ref={el => (inputRefs.current[i] = el)}
						type="text"
						inputMode="numeric"
						maxLength={1}
						value={digit}
						onChange={e => handleDigitChange(i, e.target.value)}
						onKeyDown={e => handleKeyDown(i, e)}
						disabled={isVerifying || secondsLeft === 0}
						className={`w-11 h-14 text-center text-xl font-bold border-2 rounded-lg outline-none transition-colors
							${digit ? "border-blue-500 bg-blue-50" : "border-gray-300"}
							${error ? "border-red-400 bg-red-50" : ""}
							focus:border-blue-500 disabled:opacity-50`}
					/>
				))}
			</div>

			{/* Timer */}
			<div className="flex items-center gap-2 text-sm">
				{secondsLeft > 0 ? (
					<span className={`tabular-nums font-medium ${secondsLeft <= 30 ? "text-red-500" : "text-gray-500"}`}>
						Kod ważny przez: {format()}
					</span>
				) : (
					<span className="text-red-500">Kod wygasł</span>
				)}
			</div>

			{error && (
				<p className="text-sm text-red-600 font-medium">{error}</p>
			)}

			<div className="flex flex-col gap-2 w-full">
				<Button
					variant="outline_primary"
					disabled={digits.join("").length !== 6 || isVerifying || secondsLeft === 0}
					onClick={() => verifyCode(digits.join(""))}>
					{isVerifying ? "Weryfikowanie..." : "Weryfikuj"}
				</Button>

				<Button
					variant="outline"
					onClick={handleResend}
					className="gap-2">
					<RotateCcw className="h-4 w-4" />
					Wyślij nowy kod
				</Button>

				<Button variant="ghost" onClick={onCancel} className="text-gray-500">
					Anuluj i wróć do logowania
				</Button>
			</div>
		</div>
	);
}
