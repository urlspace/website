import { createFileRoute } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import {
	ButtonBiggie,
	Docs,
	Heading,
	Manual,
	Prose,
	Toc,
} from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/desktop-and-mobile-app",
)({
	component: App,
	head: () => {
		const title = "Desktop and mobile app | url.space";
		const description =
			"Use url.space on desktop and mobile by installing it as a progressive web app.";
		const url = "https://url.space/documentation/desktop-and-mobile-app";

		return {
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
				{ property: "og:url", content: url },
			],
			links: [{ rel: "canonical", href: url }],
		};
	},
});

function subscribe() {
	return () => {};
}

function canInstall() {
	return "install" in navigator;
}

async function install() {
	try {
		await (navigator as Navigator & { install: () => Promise<void> }).install();
	} catch {
		// Rejects when the user dismisses the install dialog.
	}
}

function App() {
	const installable = useSyncExternalStore(subscribe, canInstall, () => false);

	return (
		<Docs>
			<Heading level={1} text="Desktop and mobile app" />
			<Prose>
				<p>
					There are no plans for a native desktop or mobile app for url.space.
					It works great as a progressive web app (PWA), though. PWAs look and
					behave much like native apps, but they're built with web technologies,
					which I know far better than the tools needed for native apps.
				</p>
				{installable ? (
					<ButtonBiggie text="Install url.space as a PWA" onClick={install} />
				) : (
					<>
						<Toc>
							<ul>
								<li>
									<a href="#chromium-desktop">
										Chrome, Edge and other Chromium browsers on desktop
									</a>
								</li>
								<li>
									<a href="#safari-macos">Safari on macOS</a>
								</li>
								<li>
									<a href="#firefox-desktop">Firefox on desktop</a>
								</li>
								<li>
									<a href="#iphone-and-ipad">iPhone and iPad</a>
								</li>
								<li>
									<a href="#android">Android</a>
								</li>
							</ul>
						</Toc>
						<hr />
						<Heading
							level={2}
							text="Chrome, Edge and other Chromium browsers on desktop"
							id="chromium-desktop"
						/>
						<Manual
							steps={[
								"Open url.space in Chrome, Edge, Brave or another Chromium browser.",
								<>
									Click the install icon on the right of the address bar, or
									open the browser menu and choose <b>Install url.space</b>.
								</>,
								<>
									Confirm with <b>Install</b>.
								</>,
							]}
						/>
						<Heading level={2} text="Safari on macOS" id="safari-macos" />
						<Manual
							steps={[
								"Open url.space in Safari on macOS Sonoma or later.",
								<>
									Open the <b>File</b> menu and choose <b>Add to Dock</b>.
								</>,
								<>
									Confirm with <b>Add</b>.
								</>,
							]}
						/>
						<Heading level={2} text="Firefox on desktop" id="firefox-desktop" />
						<p>Firefox on desktop doesn't support installing web apps.</p>
						<Heading level={2} text="iPhone and iPad" id="iphone-and-ipad" />
						<Manual
							steps={[
								"Open url.space in Safari, or in Chrome, Edge or Firefox on iOS 16.4 or later.",
								<>
									Tap the <b>Share</b> button.
								</>,
								<>
									Choose <b>Add to Home Screen</b> and tap <b>Add</b>.
								</>,
							]}
						/>
						<Heading level={2} text="Android" id="android" />
						<Manual
							steps={[
								"Open url.space in Chrome, Firefox, Samsung Internet or Edge.",
								"Open the browser menu.",
								<>
									Choose <b>Install app</b> or <b>Add to Home screen</b> and
									confirm.
								</>,
							]}
						/>
					</>
				)}
			</Prose>
		</Docs>
	);
}
