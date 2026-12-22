import styles from "./DashboardMenu.module.css";

function DashboardMenu({
	children,
	fadeIn,
	order,
}: {
	children: React.ReactNode;
	fadeIn?: boolean;
	order?: number;
}) {
	return (
		<menu
			role="list"
			className={[styles.list, fadeIn && styles.fadeIn]
				.filter(Boolean)
				.join(" ")}
			style={{
				animationDelay: fadeIn && order ? `${order * 3}ms` : undefined,
			}}
		>
			{children}
		</menu>
	);
}

function DashboardMenuLi({ children }: { children: React.ReactNode }) {
	return <li className={styles.item}>{children}</li>;
}

DashboardMenu.Li = DashboardMenuLi;

export default DashboardMenu;
