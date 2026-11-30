import styles from "./Pre.module.css";

function Pre({ children }: { children: string }) {
	return (
		<pre className={styles.pre}>
			<code>{children}</code>
		</pre>
	);
}

export default Pre;
