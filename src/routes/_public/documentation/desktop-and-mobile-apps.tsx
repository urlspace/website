import { createFileRoute } from "@tanstack/react-router";

import { Heading, Page, Prose } from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/desktop-and-mobile-apps",
)({
	component: App,
	head: () => ({
		meta: [
			{
				title: "Desktop and mobile apps | url.space",
			},
		],
	}),
});

function App() {
	return (
		<Page.Main>
			<Heading level={1} text="Desktop and mobile apps" />
			<Prose>
				<p>Coming coon. Sorry!</p>
			</Prose>
		</Page.Main>
	);
}
