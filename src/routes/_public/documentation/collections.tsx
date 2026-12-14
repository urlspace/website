import { createFileRoute, Link } from "@tanstack/react-router";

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
					as a folder. Unlike tags, a link can belong to only one collection.
					The free plan allows up to 100 collections.
				</p>
				<p>
					A collection needs a name between 2 and 128 characters. A description
					is optional and can be up to 1,024 characters. Public and
					password-protected collections also need a slug, which becomes part of
					their URL. It can contain only lowercase letters, numbers and hyphens,
					and must be 2 to 128 characters. A password must be 6 to 64
					characters.
				</p>
				<p>
					To list the links in a collection, search for{" "}
					<code>collection:</code> followed by the collection's name in quotes.
					For example, <code>collection:"Blog posts"</code> lists all links in
					the "Blog posts" collection. You can also manage your collections
					through the{" "}
					<Link to="/documentation/api" hash="collections">
						API
					</Link>
					.
				</p>
				<hr />
				<Heading level={2} text="Visibility" />
				<p>
					Visibility controls who can see a collection. Collections are private
					by default, and on the Unlimited plan you can also make them public or
					password-protected. This is useful when you want to share a curated
					collection with others. Public collections work well for things like{" "}
					<a href="https://url.space/pawelgrzybek/wishlist">
						a birthday wishlist
					</a>{" "}
					or{" "}
					<a href="https://url.space/pawelgrzybek/record-stores-in-northampton">
						a list of your favourite record stores in town
					</a>
					.
				</p>
				<p>
					A public collection has its own address,{" "}
					<code>url.space/username/slug</code>. Your profile page at{" "}
					<code>url.space/username</code> lists all your public collections.
					Each public collection also has an RSS feed, so visitors can follow it
					in their feed reader.
				</p>
			</Prose>
		</Docs>
	);
}
