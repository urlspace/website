import { useId, useState } from "react";

import Button from "../DashboardButton/DashboardButton";
import ButtonLink from "../DashboardButton/DashboardButtonLink";
import Drawer from "../Drawer/Drawer";
import Icon from "../Icons/Icons";

import styles from "./Docs.module.css";

const sections = [
	{
		title: "Core concepts",
		links: [
			{ to: "/documentation/links", text: "Links" },
			{ to: "/documentation/collections", text: "Collections" },
			{ to: "/documentation/tags", text: "Tags" },
		],
	},
	{
		title: "Apps and integrations",
		links: [
			{ to: "/documentation/desktop-and-mobile-app", text: "Desktop and mobile app" },
			{ to: "/documentation/browser-extension", text: "Browser extension" },
			{ to: "/documentation/apple-shortcuts", text: "Apple Shortcuts" },
			{ to: "/documentation/raycast-extension", text: "Raycast extension" },
		],
	},
	{
		title: "For developers",
		links: [{ to: "/documentation/api", text: "API" }],
	},
];

function Nav({ onNavigate }: { onNavigate?: () => void }) {
	const id = useId();

	return (
		<nav aria-label="Documentation">
			<ul className={styles.nav}>
				{sections.map((section, index) => (
					<li key={section.title} className={styles.navSection}>
						<span id={`${id}-${index}`} className={styles.navTitle}>
							{section.title}
						</span>
						<ul aria-labelledby={`${id}-${index}`}>
							{section.links.map((link) => (
								<li key={link.to}>
									<ButtonLink
										to={link.to}
										onClick={onNavigate}
										text={link.text}
									/>
								</li>
							))}
						</ul>
					</li>
				))}
			</ul>
		</nav>
	);
}

function Docs({ children }: { children: React.ReactNode }) {
	const [isNavOpen, setIsNavOpen] = useState(false);

	return (
		<div className={styles.wrapper}>
			<div className={styles.bar}>
				<Button
					onClick={() => setIsNavOpen(true)}
					text="Browse docs"
					icon={<Icon.Book />}
				/>
			</div>

			<div className={styles.grid}>
				<div className={styles.aside}>
					<Nav />
				</div>

				<div className={styles.mainContainer}>
					<main className={styles.main}>{children}</main>
				</div>
			</div>
			<Drawer open={isNavOpen} onClose={() => setIsNavOpen(false)} title="Docs">
				<Nav onNavigate={() => setIsNavOpen(false)} />
			</Drawer>
		</div>
	);
}

function Full({ children }: { children: React.ReactNode }) {
	return <div className={styles.full}>{children}</div>;
}

Docs.Full = Full;

export default Docs;
