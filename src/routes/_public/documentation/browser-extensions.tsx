import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/browser-extensions",
)({
	component: App,
	head: () => {
		const title = "Browser extensions | url.space";
		const description =
			"Browser extensions for saving links to url.space. Coming soon.";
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
				<p>Coming coon. Sorry!</p>
			</Prose>
		</Docs>
	);
}
