import { useState, useEffect } from "react";

/**
 * Śledzi czy dany media query jest spełniony.
 * Reaktywny — aktualizuje się gdy zmienia się rozmiar okna.
 *
 * @example
 * const isMobile = useMediaQuery("(max-width: 768px)");
 * const isDesktop = useMediaQuery("(min-width: 1024px)");
 * const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
 */
export function useMediaQuery(query) {
	const [matches, setMatches] = useState(
		() => window.matchMedia(query).matches
	);

	useEffect(() => {
		const mediaQuery = window.matchMedia(query);
		setMatches(mediaQuery.matches);

		const handler = e => setMatches(e.matches);
		mediaQuery.addEventListener("change", handler);
		return () => mediaQuery.removeEventListener("change", handler);
	}, [query]);

	return matches;
}

// Gotowe presety dla typowych breakpointów Tailwind
export function useIsMobile()  { return useMediaQuery("(max-width: 767px)"); }
export function useIsTablet()  { return useMediaQuery("(min-width: 768px) and (max-width: 1023px)"); }
export function useIsDesktop() { return useMediaQuery("(min-width: 1024px)"); }
