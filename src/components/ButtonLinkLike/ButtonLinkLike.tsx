import styles from "./ButtonLinkLike.module.css";

function ButtonLinkLike({
	text,
	onClick,
	disabled,
}: {
	text: string;
	onClick: () => void;
	disabled?: boolean;
}) {
	return (
		<button
			className={styles.buttonLinkLike}
			onClick={onClick}
			type="button"
			disabled={disabled}
		>
			{text}
		</button>
	);
}

export default ButtonLinkLike;
