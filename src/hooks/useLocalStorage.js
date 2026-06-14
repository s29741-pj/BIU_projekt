import { useState, useCallback } from "react";

/**
 * useState zsynchronizowany z localStorage.
 * Automatycznie serializuje/deserializuje JSON.
 *
 * @example
 * const [theme, setTheme] = useLocalStorage("theme", "light");
 */
export function useLocalStorage(key, initialValue) {
	const [storedValue, setStoredValue] = useState(() => {
		try {
			const item = localStorage.getItem(key);
			return item !== null ? JSON.parse(item) : initialValue;
		} catch {
			return initialValue;
		}
	});

	const setValue = useCallback(
		value => {
			try {
				const valueToStore =
					value instanceof Function ? value(storedValue) : value;
				setStoredValue(valueToStore);
				localStorage.setItem(key, JSON.stringify(valueToStore));
			} catch (error) {
				console.warn(`useLocalStorage: błąd zapisu klucza "${key}"`, error);
			}
		},
		[key, storedValue]
	);

	const removeValue = useCallback(() => {
		try {
			setStoredValue(initialValue);
			localStorage.removeItem(key);
		} catch (error) {
			console.warn(`useLocalStorage: błąd usuwania klucza "${key}"`, error);
		}
	}, [key, initialValue]);

	return [storedValue, setValue, removeValue];
}
