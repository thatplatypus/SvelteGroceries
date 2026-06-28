const HOLD_MS = 500;
const MOVE_TOLERANCE = 10;

export function longpress(node: HTMLElement, callback: () => void) {
	let current = callback;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let startX = 0;
	let startY = 0;

	const clear = () => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	const onPointerDown = (event: PointerEvent) => {
		if (event.button !== 0) return;
		startX = event.clientX;
		startY = event.clientY;
		timer = setTimeout(() => {
			timer = null;
			current();
		}, HOLD_MS);
	};

	const onPointerMove = (event: PointerEvent) => {
		if (timer === null) return;
		if (
			Math.abs(event.clientX - startX) > MOVE_TOLERANCE ||
			Math.abs(event.clientY - startY) > MOVE_TOLERANCE
		) {
			clear();
		}
	};

	const onContextMenu = (event: MouseEvent) => {
		event.preventDefault();
		clear();
		current();
	};

	node.addEventListener('pointerdown', onPointerDown);
	node.addEventListener('pointermove', onPointerMove);
	node.addEventListener('pointerup', clear);
	node.addEventListener('pointercancel', clear);
	node.addEventListener('pointerleave', clear);
	node.addEventListener('contextmenu', onContextMenu);

	return {
		update(next: () => void) {
			current = next;
		},
		destroy() {
			clear();
			node.removeEventListener('pointerdown', onPointerDown);
			node.removeEventListener('pointermove', onPointerMove);
			node.removeEventListener('pointerup', clear);
			node.removeEventListener('pointercancel', clear);
			node.removeEventListener('pointerleave', clear);
			node.removeEventListener('contextmenu', onContextMenu);
		}
	};
}
