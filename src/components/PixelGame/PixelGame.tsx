import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import styles from "./PixelGame.module.css";

const pattern = [
	"...........",
	".#.#.##.#..",
	".#.#.#..#..",
	".###.#..##.",
	"...........",
];
const columns = pattern[0].length;
const target = [...pattern.join("")].map((cell) => cell === "#");

const moves: Record<string, [row: number, column: number]> = {
	h: [0, -1],
	j: [1, 0],
	k: [-1, 0],
	l: [0, 1],
	ArrowLeft: [0, -1],
	ArrowDown: [1, 0],
	ArrowUp: [-1, 0],
	ArrowRight: [0, 1],
};

function PixelGame() {
	const navigate = useNavigate();
	const [selected, setSelected] = useState(() => target.map(() => false));
	const [active, setActive] = useState(0);
	const cells = useRef<(HTMLDivElement | null)[]>([]);

	useEffect(() => {
		cells.current[0]?.focus();
	}, []);

	function toggle(index: number) {
		const next = selected.map((value, i) => (i === index ? !value : value));
		setSelected(next);

		if (next.every((value, i) => value === target[i])) {
			void navigate({ to: "/" });
		}
	}

	function handleKeyDown(
		event: React.KeyboardEvent<HTMLDivElement>,
		index: number,
	) {
		if (event.altKey || event.ctrlKey || event.metaKey) return;

		if (event.key === " ") {
			event.preventDefault();
			toggle(index);
			return;
		}

		const move = moves[event.key];
		if (!move) return;

		const row = Math.floor(index / columns) + move[0];
		const column = (index % columns) + move[1];
		if (row < 0 || row >= pattern.length || column < 0 || column >= columns) {
			return;
		}

		event.preventDefault();
		const next = row * columns + column;
		setActive(next);
		cells.current[next]?.focus();
	}

	return (
		<div
			role="grid"
			aria-label="Drawing board"
			aria-multiselectable="true"
			className={styles.grid}
			style={{ "--columns": columns } as React.CSSProperties}
		>
			{pattern.map((line, row) => (
				<div role="row" key={row} className={styles.row}>
					{[...line].map((_, column) => {
						const index = row * columns + column;
						return (
							<div
								role="gridcell"
								key={column}
								ref={(element) => {
									cells.current[index] = element;
								}}
								tabIndex={index === active ? 0 : -1}
								aria-selected={selected[index]}
								className={[styles.cell, target[index] && styles.target]
									.filter(Boolean)
									.join(" ")}
								onFocus={() => setActive(index)}
								onClick={() => toggle(index)}
								onKeyDown={(event) => handleKeyDown(event, index)}
							/>
						);
					})}
				</div>
			))}
		</div>
	);
}

export default PixelGame;
