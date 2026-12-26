import { Button } from "#/components";
import useTheme from "#/hooks/useTheme.ts";

import styles from "./MenuTheme.module.css";

function MenuTheme() {
	const [theme, setTheme] = useTheme();

	return (
		<ul className={styles.list} aria-label="Theme">
			<li className={styles.item}>
				<Button
					ariaPressed={theme === "system"}
					onClick={() => setTheme("system")}
					text="System"
				/>
			</li>
			<li className={styles.item}>
				<Button
					ariaPressed={theme === "light"}
					onClick={() => setTheme("light")}
					text="Light"
				/>
			</li>
			<li className={styles.item}>
				<Button
					ariaPressed={theme === "dark"}
					onClick={() => setTheme("dark")}
					text="Dark"
				/>
			</li>
		</ul>
	);
}

export default MenuTheme;
