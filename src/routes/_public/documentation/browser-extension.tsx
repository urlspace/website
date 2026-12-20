import { createFileRoute, Link } from "@tanstack/react-router";

import {
	ButtonBiggieLink,
	Docs,
	Heading,
	Prose,
	Stack,
} from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/browser-extension",
)({
	component: App,
	head: () => {
		const title = "Browser extension | url.space";
		const description =
			"Save the current page or all open tabs to url.space with the browser extension.";
		const url = "https://url.space/documentation/browser-extension";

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
			<Heading level={1} text="Browser extension" />
			<Prose>
				<p>
					The browser extension is one of the easiest and quickest ways to add a
					link to your account. Click the toolbar icon or press <kbd>Alt</kbd> +{" "}
					<kbd>Shift</kbd> + <kbd>U</kbd> to add a link. You can also
					right-click the extension icon to get to additional options, like
					saving all open tabs to a collection or quick access to your dashboard
					and extension settings. The extension requires an API token that you
					can generate on the{" "}
					<Link to="/settings" hash="access-tokens">
						Settings page
					</Link>
					.
				</p>

				<Stack gap={0.5}>
					<ButtonBiggieLink
						to="https://chromewebstore.google.com/detail/urlspace/djffninpebggbbeckceahjcemfolgfik"
						text="Download Chrome extension"
					/>

					<ButtonBiggieLink
						to="https://microsoftedge.microsoft.com/addons/detail/urlspace/jojejinnijhhhggnndbehloklpojihmk"
						text="Download Edge extension"
					/>

					<ButtonBiggieLink
						to="https://addons.mozilla.org/en-GB/firefox/addon/urlspace/"
						text="Download Firefox extension"
					/>
				</Stack>

				<p>Safari extension is coming soon.</p>
			</Prose>
		</Docs>
	);
}
