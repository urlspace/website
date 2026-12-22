import styles from "./DashboardList.module.css";

function DashboardList({
	ariaLabel,
	children,
}: {
	ariaLabel?: string;
	children: React.ReactNode;
}) {
	return (
		<ul className={styles.list} role="list" aria-label={ariaLabel}>
			{children}
		</ul>
	);
}

function DashboardListLi({
	children,
	loading,
	hideOnTouchDevice,
}: {
	children: React.ReactNode;
	loading?: boolean;
	hideOnTouchDevice?: boolean;
}) {
	return (
		<li
			className={[
				styles.item,
				loading && styles.loading,
				hideOnTouchDevice && styles.hideOnTouchDevice,
			]
				.filter(Boolean)
				.join(" ")}
		>
			{children}
		</li>
	);
}

DashboardList.Li = DashboardListLi;

export default DashboardList;
