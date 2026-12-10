import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/tags")({
	component: App,
	head: () => {
		const title = "Tags | url.space";
		const description =
			"Learn how to label links with tags on url.space. Give a link up to 10 tags to find related links across collections.";
		const url = "https://url.space/documentation/tags";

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
			<Heading level={1} text="Tags" />
			<Prose>
				<p>
					Tags are one way to organise your links. Think of a tags as a labels:
					unlike collectoins, a link can have multiple of them (up to 10). The
					free plan allows up to 100 tags in total.
				</p>
			</Prose>
		</Docs>
	);
}
