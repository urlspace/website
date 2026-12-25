import { Link } from "@tanstack/react-router";

import MenuElsewhere from "../MenuElsewhere/MenuElsewhere";
import MenuTheme from "../MenuTheme/MenuTheme";

import styles from "./Footer.module.css";

function Footer() {
	return (
		<div className={styles.footer}>
			<MenuElsewhere />
			<MenuTheme />
			<ul className={styles.navList}>
				<li>© {new Date().getFullYear()} url.space</li>
				<li>
					<Link to="/privacy-policy">
						Privacy policy
					</Link>
				</li>
				<li>
					<Link to="/terms-of-service">
						Terms of service
					</Link>
				</li>
			</ul>
		</div>
	);
}

export default Footer;
