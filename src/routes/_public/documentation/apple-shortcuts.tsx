import { createFileRoute, Link } from "@tanstack/react-router";

import appleShortcutsDarkAvif from "#/assets/images/apple-shortcuts-dark.avif";
import appleShortcutsDarkPng from "#/assets/images/apple-shortcuts-dark.png";
import appleShortcutsDarkWebp from "#/assets/images/apple-shortcuts-dark.webp";
import appleShortcutsLightAvif from "#/assets/images/apple-shortcuts-light.avif";
import appleShortcutsLightPng from "#/assets/images/apple-shortcuts-light.png";
import appleShortcutsLightWebp from "#/assets/images/apple-shortcuts-light.webp";
import appleShortcutsMp4 from "#/assets/videos/apple-shortcuts.mp4";
import {
	ButtonBiggieLink,
	Docs,
	Heading,
	Prose,
	Stack,
} from "#/components/index.ts";
import useTheme from "#/hooks/useTheme.ts";

export const Route = createFileRoute("/_public/documentation/apple-shortcuts")({
	component: App,
	head: () => {
		const title = "Apple Shortcuts | url.space";
		const description =
			"Save links to url.space from the share sheet on macOS, iPadOS and iOS with Apple Shortcuts.";
		const url = "https://url.space/documentation/apple-shortcuts";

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

function App() {
	const [theme] = useTheme();
	const darkMedia =
		theme === "system" ? "(prefers-color-scheme: dark)" : undefined;

	return (
		<Docs>
			<Heading level={1} text="Apple Shortcuts" />
			<Prose>
				<p>
					Apple Shortcuts is the quickest way to save a link from the share
					sheet of your Apple device.
				</p>

				<Stack gap={0.5}>
					<ButtonBiggieLink
						to="https://www.icloud.com/shortcuts/f91e235b9e0847fcacf574c877522ac3"
						text="Apple Shortcut: Save link"
					/>
					<ButtonBiggieLink
						to="https://www.icloud.com/shortcuts/98494a7c9eef4553b63391ad90b77c9d"
						text="Apple Shortcut: For later"
					/>
				</Stack>

				<video
					src={appleShortcutsMp4}
					width={2160}
					height={2160}
					controls
					playsInline
					preload="metadata"
					aria-label="Saving a link with the url.space shortcut from the iOS share sheet"
				/>

				<picture>
					{theme !== "light" ? (
						<>
							<source
								srcSet={appleShortcutsDarkAvif}
								type="image/avif"
								media={darkMedia}
							/>
							<source
								srcSet={appleShortcutsDarkWebp}
								type="image/webp"
								media={darkMedia}
							/>
							<source srcSet={appleShortcutsDarkPng} media={darkMedia} />
						</>
					) : null}
					<source srcSet={appleShortcutsLightAvif} type="image/avif" />
					<source srcSet={appleShortcutsLightWebp} type="image/webp" />
					<img
						src={appleShortcutsLightPng}
						width={3060}
						height={3036}
						alt="The url.space Save link and For later shortcuts in the Shortcuts app and in the iOS share sheet"
					/>
				</picture>

				<Heading level={2} text="Setup" />
				<ol>
					<li>Install the shortcuts from the links above.</li>
					<li>
						Create an API token in your settings under{" "}
						<Link to="/settings" hash="access-tokens">
							"Access tokens"
						</Link>
						. The shortcut uses it instead of your password.
					</li>
					<li>
						Run the shortcut, paste the token when asked, and allow it to
						connect to the url.space API.
					</li>
				</ol>

				<Heading level={2} text="Limitations" />
				<ul>
					<li>Requires macOS, iPadOS or iOS 27 or later.</li>
					<li>
						Links are saved with an automatically filled title and description,
						without a collection or tags. To customise these, use a browser
						extension.
					</li>
				</ul>
			</Prose>
		</Docs>
	);
}
