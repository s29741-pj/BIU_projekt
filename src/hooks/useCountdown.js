import { useState, useEffect, useCallback } from "react";

/**
 * Odlicza czas od podanej liczby sekund do zera.
 * Wywołuje onExpire gdy czas dobiegnie końca.
 *
 * @example
 * const { secondsLeft, isRunning, reset } = useCountdown(60, handleTimeUp);
 */
export function useCountdown(initialSeconds, onExpire) {
	const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
	const [isRunning, setIsRunning] = useState(true);

	useEffect(() => {
		if (!isRunning || secondsLeft <= 0) return;

		const timer = setInterval(() => {
			setSecondsLeft(s => {
				if (s <= 1) {
					clearInterval(timer);
					setIsRunning(false);
					onExpire?.();
					return 0;
				}
				return s - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [isRunning, secondsLeft, onExpire]);

	const reset = useCallback(() => {
		setSecondsLeft(initialSeconds);
		setIsRunning(true);
	}, [initialSeconds]);

	const stop = useCallback(() => setIsRunning(false), []);

	const format = useCallback(() => {
		const m = Math.floor(secondsLeft / 60);
		const s = secondsLeft % 60;
		return `${m}:${s.toString().padStart(2, "0")}`;
	}, [secondsLeft]);

	return { secondsLeft, isRunning, reset, stop, format };
}
