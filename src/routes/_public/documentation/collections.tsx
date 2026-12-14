import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/collections")({
	component: App,
	head: () => {
		const title = "Collections | url.space";
		const description =
			"Learn how to organise links into collections on url.space and control who can see them: private, public or password-protected.";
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
					The free plan allows up to 100 collections.
				</p>
				<hr />
				<Heading level={2} text="Visibility" />
				<p>
					Visibility controls who can see a collection. Collections are private
					by default, and on the Unlimited plan you can also make them public or
					password-protected. This is useful when you want to share a curated
					collection with others.
				</p>
				<p>
					Public collections work well for things like{" "}
					<a href="https://url.space/pawelgrzybek/wishlist">a birthday wishlist</a>{" "}
					or{" "}
					<a href="https://url.space/pawelgrzybek/record-stores-in-northampton">
						a list of your favourite record stores in town
					</a>
					.
				</p>
			</Prose>
		</Docs>
	);
}
