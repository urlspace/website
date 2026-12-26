import { ButtonLink, Icon, Logo } from "..";

import styles from "./HeaderProtected.module.css";

function HeaderProtected() {
	return (
		<header className={styles.header}>
			<Logo to="/dashboard" />
			<ButtonLink
				icon={<Icon.Back />}
				to="/dashboard"
				text="Back to dashboard"
			/>
		</header>
	);
}

export default HeaderProtected;
