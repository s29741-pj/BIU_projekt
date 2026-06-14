import { useState, useEffect } from "react";

/**
 * Opóźnia aktualizację wartości o podany czas.
 * Przydatny przy wyszukiwaniu — nie odpytuje API po każdym znaku.
 *
 * @example
 * const debouncedQuery = useDebounce(searchQuery, 400);
 * useEffect(() => { fetchResults(debouncedQuery) }, [debouncedQuery]);
 */
export function useDebounce(value, delay = 300) {
	const [debouncedValue, setDebouncedValue] = useState(value);

	useEffect(() => {
		const timer = setTimeout(() => setDebouncedValue(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);

	return debouncedValue;
}
