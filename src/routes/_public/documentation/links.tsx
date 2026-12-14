import { createFileRoute, Link } from "@tanstack/react-router";

import { Docs, Heading, Prose, Toc } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/links")({
	component: App,
	head: () => {
		const title = "Links | url.space";
		const description =
			"Learn how to add links to url.space, mark them as favourites or for later, and keep track of why you saved them.";
		const url = "https://url.space/documentation/links";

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
			<Heading level={1} text="Links" />
			<Prose>
				<p>It is all about links. The free plan allows up to 1000 links.</p>
				<p>
					A link needs a URL and a title. The title must be 3 to 255 characters.
					A description is optional and can be up to 512 characters. A link can
					belong to one collection and have up to 10 tags.
				</p>
				<p>
					To find a link, search for any part of its title or URL. For example,{" "}
					<code>wax</code> lists all links with "wax" in the title or URL. You
					can also manage your links through the{" "}
					<Link to="/documentation/api" hash="links">
						API
					</Link>
					.
				</p>
				<Toc>
					<ul>
						<li>
							<a href="#adding-a-link">Adding a link</a>
						</li>
						<li>
							<a href="#favourites">Favourites</a>
						</li>
						<li>
							<a href="#for-later">For later</a>
						</li>
						<li>
							<a href="#importing-and-exporting">
								Importing and exporting your links
							</a>
						</li>
						<li>
							<a href="#advanced-search-queries">Advanced search queries</a>
						</li>
						<li>
							<a href="#keyboard-shortcuts">
								Navigation using keyboard shortcuts
							</a>
						</li>
					</ul>
				</Toc>
				<hr />
				<Heading level={2} text="Adding a link" id="adding-a-link" />
				<p>
					There are plenty of ways to add a new link to your space. Click the
					"Add link" button at the top of the dashboard or in the filters
					sidebar, or press <kbd>n</kbd> on your keyboard to open the new link
					dialog. The{" "}
					<Link to="/documentation/browser-extension">browser extension</Link>{" "}
					is another quick and convenient way to add a link to your account.
				</p>
				<Heading level={2} text="Favourites" id="favourites" />
				<p>
					Mark the links closest to your heart as favourites. Use the
					"Favourite" button under each link, or press <kbd>f</kbd> while a link
					is focused. To list your favourites, click "Favourite" in the filters
					sidebar, press <kbd>g</kbd> <kbd>f</kbd> ("go to favourites") or
					search for
					<code>is:favourite</code>.
				</p>
				<Heading level={2} text="For later" id="for-later" />
				<p>
					"For later" comes in handy for links you want to keep but don't have
					time to read yet. Use the "For later" button under each link, or press{" "}
					<kbd>l</kbd> while a link is focused. To list these links, click "For
					later" in the filters sidebar, press <kbd>g</kbd> <kbd>l</kbd> ("go to
					for later") or search for <code>is:for-later</code>.
				</p>
				<Heading
					level={2}
					text="Importing and exporting your links"
					id="importing-and-exporting"
				/>
				<p>
					You can import links on the <Link to="/tools">Tools page</Link>.
					Imports are supported from Chrome, Edge, Brave, Opera, Vivaldi,
					Firefox and Safari, and from Pinboard, Raindrop.io and linkding. You
					can also move links from another url.space account. Step-by-step
					instructions appear when you choose a source.
				</p>
				<p>
					The same page lets you export all your links to an HTML bookmarks
					file, which most browsers and bookmarking services can import.
				</p>
				<Heading
					level={2}
					text="Advanced search queries"
					id="advanced-search-queries"
				/>
				<p>
					Search filters can be combined. To find your favourite links in the
					"Record Stores" collection, tagged #amsterdam, with "wax" in the
					title, search for{" "}
					<code>is:favourite collection:"Record Stores" #amsterdam wax</code>.
					Typing all this by hand is not the most user-friendly way, but luckily
					the query is generated for you as you interact with filters on the
					sidebar.
				</p>
				<Heading
					level={2}
					text="Navigation using keyboard shortcuts"
					id="keyboard-shortcuts"
				/>
				<p>
					Mastering the keyboard shortcuts takes a while, but it is worth the
					investment. There is no point listing them all here, but remember one
					key <kbd>?</kbd>. Press it to open a dialogue with all the available
					shortcuts. Learn them one by one, and you will soon fly through your
					links.
				</p>
			</Prose>
		</Docs>
	);
}
