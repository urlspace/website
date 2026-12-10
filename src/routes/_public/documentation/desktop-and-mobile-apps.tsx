import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/desktop-and-mobile-apps",
)({
	component: App,
	head: () => {
		const title = "Desktop and mobile apps | url.space";
		const description = "Desktop and mobile apps for url.space. Coming soon.";
		const url = "https://url.space/documentation/desktop-and-mobile-apps";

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
			<Heading level={1} text="Desktop and mobile apps" />
			<Prose>
				<p>Coming coon. Sorry!</p>
			</Prose>
		</Docs>
	);
}
