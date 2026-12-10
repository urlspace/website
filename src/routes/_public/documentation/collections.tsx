import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/collections")({
	component: App,
	head: () => {
		const title = "Collections | url.space";
		const description =
			"Learn how to organise links into collections on url.space and control who can see them: private, public or password protected.";
		const url = "https://url.space/documentation/collections";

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
			<Heading level={1} text="Collections" />
			<Prose>
				<p>
					Collections are one way to organise your links. Think of a collection
					as a folder: unlike tags, a link can belong to only one collection.
					Collections are private by default. The free plan allows up to 100
					collections.
				</p>
				<hr />
				<Heading level={2} text="Visibility" />
				<p>
					Feasibility allows you to control who can see your collection. They
					are private by default. But subscribers to the unlimited plan can also
					make them public or password protected. This is incredibly useful if
					you would like to share your curated collection with others.
				</p>
			</Prose>
		</Docs>
	);
}
