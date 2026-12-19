import { createFileRoute, Link } from "@tanstack/react-router";

import raycast1Avif from "#/assets/images/raycast-1.avif";
import raycast1Png from "#/assets/images/raycast-1.png";
import raycast1Webp from "#/assets/images/raycast-1.webp";
import raycast2Avif from "#/assets/images/raycast-2.avif";
import raycast2Png from "#/assets/images/raycast-2.png";
import raycast2Webp from "#/assets/images/raycast-2.webp";
import { ButtonBiggieLink, Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/raycast-extension",
)({
	component: App,
	head: () => {
		const title = "Raycast extension | url.space";
		const description =
			"Search, add, edit and open your url.space links without leaving the keyboard, using the url.space Raycast extension.";
		const url = "https://url.space/documentation/raycast-extension";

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
	return (
		<Docs>
			<Heading level={1} text="Raycast extension" />
			<Prose>
				<p>
					If you use <a href="https://www.raycast.com">Raycast</a>, the
					url.space extension lets you search, add, edit and open your links
					without leaving the keyboard. The first time you run a command, the
					extension asks for an API token, which you can create on the{" "}
					<Link to="/settings" hash="access-tokens">
						Settings page
					</Link>
					. In the extension preferences, you can also choose to mark new links
					as Favorite or For later by default.
				</p>

				<ButtonBiggieLink
					to="https://www.raycast.com/pawelgrzybek/url-space"
					text="Download Raycast extension"
				/>

				<picture>
					<source srcSet={raycast1Avif} type="image/avif" />
					<source srcSet={raycast1Webp} type="image/webp" />
					<img
						src={raycast1Png}
						width={1724}
						height={1174}
						alt="The Search Links command in Raycast, filtered with is:for-later, listing saved links with their sites and when they were added"
					/>
				</picture>

				<picture>
					<source srcSet={raycast2Avif} type="image/avif" />
					<source srcSet={raycast2Webp} type="image/webp" />
					<img
						src={raycast2Png}
						width={1724}
						height={1174}
						alt="The Add Link form in Raycast with URL, title, description, collection and tags fields"
					/>
				</picture>
			</Prose>
		</Docs>
	);
}
