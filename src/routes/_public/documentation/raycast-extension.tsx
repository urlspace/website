import { createFileRoute, Link } from "@tanstack/react-router";

import {
	ButtonBiggieLink,
	ButtonLink,
	ButtonLinkLike,
	Heading,
	Page,
	Prose,
	Toc,
} from "#/components/index.ts";

export const Route = createFileRoute(
	"/_public/documentation/raycast-extension",
)({
	component: App,
	head: () => ({
		meta: [
			{
				title: "Raycast extension | url.space",
			},
		],
	}),
});

function App() {
	return (
		<Page.Main>
			<Heading level={1} text="Raycast extension" />
			<Prose>
				<p>
					If you use <a href="https://www.raycast.com">Raycast</a>, the
					url.space extension lets you search, add, edit and open your links
					without leaving the keyboard. The first time you run a command, the
					extension asks for an API token, which you can crate on the{" "}
					<Link to="/settings">Settings page</Link>. In the extension
					preferences, you can also choose to mark new links as Favorite or For
					later by default.
				</p>

				<ButtonBiggieLink
					to="https://www.raycast.com/pawelgrzybek/url-space"
					text="Download Raycast extension"
				/>
			</Prose>
		</Page.Main>
	);
}
