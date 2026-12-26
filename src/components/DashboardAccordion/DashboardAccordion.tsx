import { Icon } from "#/components";

import styles from "./DashboardAccordion.module.css";

function DashboardAccordion({
	summary,
	children,
}: {
	summary: string;
	children: React.ReactNode;
}) {
	return (
		<details className={styles.details} open>
			<summary className={styles.summary}>
				{summary}
				<Icon.ChevronDown />
			</summary>
			{children}
		</details>
	);
}

export default DashboardAccordion;
