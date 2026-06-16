import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Renderuje dzieci poza drzewem DOM komponentu nadrzędnego.
 * Używa createPortal żeby uniknąć problemów z z-index i overflow:hidden.
 *
 * @example
 * <Portal>
 *   <div className="fixed inset-0 bg-black/50">...</div>
 * </Portal>
 *
 * @example // Własny kontener
 * <Portal containerId="tooltip-root">
 *   <Tooltip />
 * </Portal>
 */
export function Portal({ children, containerId = "portal-root" }) {
	const containerRef = useRef(null);

	useEffect(() => {
		// Znajdź lub stwórz kontener
		let container = document.getElementById(containerId);
		if (!container) {
			container = document.createElement("div");
			container.id = containerId;
			document.body.appendChild(container);
		}
		containerRef.current = container;

		// Cleanup — usuń kontener tylko jeśli go stworzylismy i jest pusty
		return () => {
			if (container && container.children.length === 0) {
				container.remove();
			}
		};
	}, [containerId]);

	if (!containerRef.current) return null;
	return createPortal(children, containerRef.current);
}
