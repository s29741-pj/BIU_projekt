import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCountdown } from "@/hooks/useCountdown";

describe("useCountdown", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("startuje od podanej liczby sekund", () => {
		const { result } = renderHook(() => useCountdown(60, vi.fn()));
		expect(result.current.secondsLeft).toBe(60);
	});

	it("odlicza sekundy", () => {
		const { result } = renderHook(() => useCountdown(10, vi.fn()));

		act(() => { vi.advanceTimersByTime(3000); });

		expect(result.current.secondsLeft).toBe(7);
	});

	it("zatrzymuje się na 0", () => {
		const onExpire = vi.fn();
		const { result } = renderHook(() => useCountdown(3, onExpire));

		act(() => { vi.advanceTimersByTime(5000); });

		expect(result.current.secondsLeft).toBe(0);
	});

	it("wywołuje onExpire gdy czas dobiegnie końca", () => {
		const onExpire = vi.fn();
		renderHook(() => useCountdown(2, onExpire));

		act(() => { vi.advanceTimersByTime(2000); });

		expect(onExpire).toHaveBeenCalledTimes(1);
	});

	it("formatuje czas jako MM:SS", () => {
		const { result } = renderHook(() => useCountdown(125, vi.fn()));
		expect(result.current.format()).toBe("2:05");
	});

	it("formatuje czas poniżej minuty", () => {
		const { result } = renderHook(() => useCountdown(45, vi.fn()));
		expect(result.current.format()).toBe("0:45");
	});

	it("reset przywraca czas i wznawia odliczanie", () => {
		const { result } = renderHook(() => useCountdown(10, vi.fn()));

		act(() => { vi.advanceTimersByTime(5000); });
		expect(result.current.secondsLeft).toBe(5);

		act(() => { result.current.reset(); });
		expect(result.current.secondsLeft).toBe(10);
		expect(result.current.isRunning).toBe(true);
	});

	it("stop zatrzymuje odliczanie", () => {
		const { result } = renderHook(() => useCountdown(10, vi.fn()));

		act(() => { result.current.stop(); });
		act(() => { vi.advanceTimersByTime(5000); });

		expect(result.current.secondsLeft).toBe(10);
		expect(result.current.isRunning).toBe(false);
	});
});
