import { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";

export function Tooltip({ children, content, delay = 300 }) {
	const [visible, setVisible] = useState(false);
	const [position, setPosition] = useState({ top: 0, left: 0 });
	const triggerRef = useRef(null);
	const timerRef = useRef(null);

	const show = useCallback(() => {
		timerRef.current = setTimeout(() => {
			if (!triggerRef.current) return;
			const rect = triggerRef.current.getBoundingClientRect();
			setPosition({
				top: rect.top - 8,
				left: rect.left + rect.width / 2,
			});
			setVisible(true);
		}, delay);
	}, [delay]);

	const hide = useCallback(() => {
		clearTimeout(timerRef.current);
		setVisible(false);
	}, []);

	useEffect(() => () => clearTimeout(timerRef.current), []);

	const tooltip = visible
		? createPortal(
				<div
					role='tooltip'
					style={{
						position: "fixed",
						top: position.top,
						left: position.left,
						transform: "translate(-50%, -100%)",
						zIndex: 9999,
						pointerEvents: "none",
						backgroundColor: "#111827",
						color: "#fff",
						fontSize: "12px",
						fontWeight: 500,
						padding: "6px 10px",
						borderRadius: "6px",
						whiteSpace: "nowrap",
						boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
					}}>
					{content}
					<div
						style={{
							position: "absolute",
							top: "100%",
							left: "50%",
							transform: "translateX(-50%)",
							width: 0,
							height: 0,
							borderLeft: "5px solid transparent",
							borderRight: "5px solid transparent",
							borderTop: "5px solid #111827",
						}}
					/>
				</div>,
				document.body,
			)
		: null;

	return (
		<>
			<span
				ref={triggerRef}
				onMouseEnter={show}
				onMouseLeave={hide}
				onFocus={show}
				onBlur={hide}
				className='inline-flex'>
				{children}
			</span>
			{tooltip}
		</>
	);
}
