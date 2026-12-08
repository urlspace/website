import { createFileRoute } from "@tanstack/react-router";

import { Docs, Heading, Prose } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/")({
	component: App,
	head: () => ({
		meta: [
			{
				title: "Documentation | url.space",
			},
		],
	}),
});

function App() {
	return (
		<Docs>
			<Heading level={1} text="Documentation" />
			<Prose>
				<p>
					Welcome to <strong>url.space</strong> You can save, organise and
					browse your links without needing a manual. When you want to delve
					deeper into a particular concept or explore more advanced features,
					this documentation is here to help.
				</p>

				<p>
					Feel free to contact me at{" "}
					<a href="mailto:mail@url.space">mail@url.space</a> to report an issue,
					suggest a feature, ask a question, or chat about the service.
				</p>
			</Prose>
		</Docs>
	);
}
