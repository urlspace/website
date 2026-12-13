import { createFileRoute, Link } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/browser-extensions",
)({
	component: App,
	head: () => {
		const title = "Browser extensions | url.space";
		const description =
			"Save the current page or all open tabs to url.space from Chrome, Firefox and Safari.";
		const url = "https://url.space/documentation/browser-extensions";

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
			<Heading level={1} text="Browser extensions" />
			<Prose>
				<p>Coming soon.</p>
				{/* <p> */}
				{/* 	The url.space browser extension saves the current page with its title, */}
				{/* 	description, tags and collection, or all open tabs at once. It's */}
				{/* 	coming soon to Chrome, Firefox and Safari. */}
				{/* </p> */}
				{/* <p> */}
				{/* 	Click the toolbar icon or press <kbd>Alt</kbd> + <kbd>Shift</kbd> +{" "} */}
				{/* 	<kbd>U</kbd> (<kbd>⌥</kbd> <kbd>⇧</kbd> <kbd>U</kbd> on macOS) to add */}
				{/* 	a link. Right-click the icon to save all tabs, open your dashboard or */}
				{/* 	change settings. The extension asks for an API token, which you can */}
				{/* 	create on the <Link to="/settings">Settings page</Link>. */}
				{/* </p> */}
				{/* <p> */}
				{/* 	Read what the extension accesses in the{" "} */}
				{/* 	<Link to="/privacy-policy" hash="browser-extension"> */}
				{/* 		privacy policy */}
				{/* 	</Link> */}
				{/* 	. */}
				{/* </p> */}
			</Prose>
		</Docs>
	);
}
