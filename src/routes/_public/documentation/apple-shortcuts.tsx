import { createFileRoute } from "@tanstack/react-router";

import appleShortcutsDarkAvif from "#/assets/images/apple-shortcuts-dark.avif";
import appleShortcutsDarkPng from "#/assets/images/apple-shortcuts-dark.png";
import appleShortcutsDarkWebp from "#/assets/images/apple-shortcuts-dark.webp";
import appleShortcutsLightAvif from "#/assets/images/apple-shortcuts-light.avif";
import appleShortcutsLightPng from "#/assets/images/apple-shortcuts-light.png";
import appleShortcutsLightWebp from "#/assets/images/apple-shortcuts-light.webp";
import { ButtonBiggieLink, Docs, Heading, Prose } from "#/components/index.ts";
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
					If you use Apple devices, Apple Shortcuts may be the quickest way to
					add a link to your url.space account. They hook into the share sheet,
					so you can save a link from anything that has a URL, on macOS, iPadOS,
					and iOS. These shortcuts is compatible only with MacOS, iPadOS and iOS
					version 27+.
				</p>
				<p>
					The first time you run a shortcut, it asks for an API token. The
					shortcut uses the token to reach the url.space API without your
					password. To create one, go to "Access tokens" in your settings and
					click "Create token".
				</p>

				<ButtonBiggieLink
					to="https://www.icloud.com/shortcuts/f91e235b9e0847fcacf574c877522ac3"
					text="Apple Shortcut: Save link"
				/>
				<ButtonBiggieLink
					to="https://www.icloud.com/shortcuts/98494a7c9eef4553b63391ad90b77c9d"
					text="Apple Shortcut: For later"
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
			</Prose>
		</Docs>
	);
}
