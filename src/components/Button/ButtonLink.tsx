import { Link } from "@tanstack/react-router";

import styles from "./Button.module.css";

function ButtonLink({
	text,
	icon,
	to,
	hash,
	reloadDocument,
	preload,
	rel,
	onClick,
}: {
	icon?: React.ReactNode;
	text: string;
	to: string;
	hash?: string;
	reloadDocument?: boolean;
	preload?: false;
	rel?: string;
	onClick?: () => void;
}) {
	return (
		<Link
			to={to}
			hash={hash}
			activeOptions={hash ? { exact: true, includeHash: true } : undefined}
			reloadDocument={reloadDocument}
			preload={preload}
			rel={rel}
			className={styles.button}
			onClick={onClick}
		>
			{icon ? <span className={styles.icon}>{icon}</span> : null}
			<span className={styles.text}>{text} </span>
		</Link>
	);
}

export default ButtonLink;
