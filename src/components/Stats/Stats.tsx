import styles from "./Stats.module.css";

function Stats({
	totalResults,
	currentPage,
	totalPages,
	responseTime,
}: {
	totalResults: number | undefined;
	currentPage: number | undefined;
	totalPages: number | undefined;
	responseTime: number | undefined;
}) {
	return (
		<dl className={styles.stats}>
			<div className={styles.item}>
				<dt className={styles.term}>Results</dt>
				<dd>{totalResults ? totalResults : 0}</dd>
			</div>

			{currentPage !== undefined &&
			totalPages !== undefined &&
			totalPages > 1 ? (
				<div className={styles.item}>
					<dt className={styles.term}>Pages</dt>
					<dd>
						{currentPage}/{totalPages}
					</dd>
				</div>
			) : null}

			{responseTime !== undefined ? (
				<div className={styles.item}>
					<dt className={styles.term}>Response time</dt>
					<dd>{responseTime}ms</dd>
				</div>
			) : null}
		</dl>
	);
}

export default Stats;
