import styles from "./Toc.module.css";

function Toc({ children }: { children: React.ReactNode }) {
	return (
		<nav aria-label="Table of contents" className={styles.toc}>
			{children}
		</nav>
	);
}

export default Toc;
