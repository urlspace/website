import { createFileRoute, Link } from "@tanstack/react-router";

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
					Tags are one way to organise your links. Think of a tag as a label.
					Unlike collections, a link can have several of them (up to 10). The
					free plan allows up to 100 tags in total.
				</p>
				<p>
					A tag needs a name between 2 and 50 characters. It can contain only
					lowercase letters, numbers and hyphens. Use hyphens for names with
					more than one word, like <code>web-dev</code>. A link can have up to
					10 tags.
				</p>
				<p>
					To list the links with a tag, search for the tag's name with a{" "}
					<code>#</code> prefix. For example, <code>#reading</code> lists all
					links tagged "reading". Search for several tags, like{" "}
					<code>#reading #web-dev</code>, to find links that have all of them.
					You can also manage your tags through the{" "}
					<Link to="/documentation/api" hash="tags">
						API
					</Link>
					.
				</p>
			</Prose>
		</Docs>
	);
}
