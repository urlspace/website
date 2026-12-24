import { useEffect, useRef, useState } from "react";

import Icon from "../Icon/Icon";

import styles from "./CopyBox.module.css";

const RESET_MS = 1000;

function CopyBox({ value, label }: { value: string; label: string }) {
	const [status, setStatus] = useState<"copied" | "failed" | null>(null);
	const resetTimeout = useRef<number>(undefined);

	useEffect(() => () => window.clearTimeout(resetTimeout.current), []);

	async function handleCopy() {
		window.clearTimeout(resetTimeout.current);

		try {
			await navigator.clipboard.writeText(value);
			setStatus("copied");
			resetTimeout.current = window.setTimeout(
				() => setStatus(null),
				RESET_MS,
			);
		} catch {
			setStatus("failed");
		}
	}

	let message = "";
	if (status === "copied") message = `${label} copied to clipboard.`;
	if (status === "failed")
		message = "Could not copy. Please copy the text manually.";

	return (
		<div className={styles.wrapper}>
			<div className={styles.box}>
				<div
					className={styles.value}
					role="region"
					aria-label={label}
					tabIndex={0}
				>
					{value}
				</div>
				<button
					type="button"
					className={styles.copy}
					aria-label={`Copy ${label}`}
					title={`Copy ${label}`}
					onClick={handleCopy}
				>
					{status === "copied" ? <Icon.Check /> : <Icon.Copy />}
				</button>
			</div>
			<output className="visually-hidden">{message}</output>
			{status === "failed" ? <p className={styles.error}>{message}</p> : null}
		</div>
	);
}

export default CopyBox;
