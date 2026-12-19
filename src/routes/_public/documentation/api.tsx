import { createFileRoute, Link } from "@tanstack/react-router";

import { Docs, Heading, Pre, Prose, Toc } from "#/components/index.ts";

export const Route = createFileRoute("/_public/documentation/api")({
	component: App,
	head: () => {
		const title = "API | url.space";
		const description =
			"Reference for the url.space API. Manage your links, collections and tags in code to automate your workflow.";
		const url = "https://url.space/documentation/api";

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
			<Heading level={1} text="API" />
			<Prose>
				<p>
					The url.space API gives you direct access to the core of your account:
					links, collections and tags. Use it to automate your workflow or
					connect url.space to the tools you already use. If you build something
					on top of it, I'd love to hear about it. Share it with me and it may
					end up featured in the documentation.
				</p>
				<p>
					All requests go to the base URL <code>https://api.url.space/v1</code>.
				</p>
				<Toc>
					<ul>
						<li>
							<a href="#authentication">Authentication</a>
						</li>
						<li>
							<a href="#rate-limiting">Rate limiting</a>
						</li>
						<li>
							<a href="#user">User</a>
							<ul>
								<li>
									<a href="#get-current-user">Get current user</a>
								</li>
							</ul>
						</li>
						<li>
							<a href="#links">Links</a>
							<ul>
								<li>
									<a href="#list-links">List links</a>
								</li>
								<li>
									<a href="#get-link">Get link</a>
								</li>
								<li>
									<a href="#create-link">Create link</a>
								</li>
								<li>
									<a href="#update-link">Update link</a>
								</li>
								<li>
									<a href="#delete-link">Delete link</a>
								</li>
							</ul>
						</li>
						<li>
							<a href="#collections">Collections</a>
							<ul>
								<li>
									<a href="#list-collections">List collections</a>
								</li>
								<li>
									<a href="#get-collection">Get collection</a>
								</li>
								<li>
									<a href="#create-collection">Create collection</a>
								</li>
								<li>
									<a href="#update-collection">Update collection</a>
								</li>
								<li>
									<a href="#delete-collection">Delete collection</a>
								</li>
							</ul>
						</li>
						<li>
							<a href="#tags">Tags</a>
							<ul>
								<li>
									<a href="#list-tags">List tags</a>
								</li>
								<li>
									<a href="#create-tag">Create tag</a>
								</li>
								<li>
									<a href="#update-tag">Update tag</a>
								</li>
								<li>
									<a href="#delete-tag">Delete tag</a>
								</li>
							</ul>
						</li>
					</ul>
				</Toc>

				<Heading level={2} text="Authentication" id="authentication" />
				<p>
					The API uses bearer token authentication. Send your API token in the{" "}
					<code>Authorization</code> header of every request.
				</p>
				<p>
					To create a token, go to{" "}
					<Link to="/settings" hash="access-tokens">
						"Access tokens"
					</Link>{" "}
					in your settings and click "Create token". You can have up to 20
					tokens, so you can use a separate one for each integration and revoke
					it without affecting the others.
				</p>

				<Heading level={2} text="Rate limiting" id="rate-limiting" />
				<p>
					The API is limited to 200 requests per minute. If you go over the
					limit, the API responds with a <code>429 Too Many Requests</code>{" "}
					status code and the following body:
				</p>
				<Pre>{`{
  "status": "error",
  "data": "too many requests"
}`}</Pre>

				<Heading level={2} text="User" id="user" />

				<Heading level={3} text="Get current user" id="get-current-user" />
				<p>Gets the account that owns the API token.</p>
				<Pre>{`curl https://api.url.space/v1/me \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a2b4c-1d3e-7f50-8a61-b2c3d4e5f607",
    "email": "jane@example.com",
    "username": "jane",
    "displayName": "Jane Doe",
    "isAdmin": false,
    "isUnlimited": false,
    "createdAt": "2026-03-14T10:22:05.412337Z",
    "updatedAt": "2026-10-02T18:45:51.903114Z",
    "stats": {
      "linksCount": 248,
      "linksLimit": 1000,
      "collectionsCount": 7,
      "collectionsLimit": 100,
      "tagsCount": 23,
      "tagsLimit": 100
    }
  }
}`}</Pre>

				<Heading level={2} text="Links" id="links" />

				<Heading level={3} text="List links" id="list-links" />
				<p>
					Lists your links, newest first. Results are paginated and can be
					filtered with the following query parameters:
				</p>
				<ul>
					<li>
						<code>page</code>: page number, starting from 1. Defaults to 1.
					</li>
					<li>
						<code>pageSize</code>: number of links per page, between 1 and 500.
						Defaults to 100.
					</li>
					<li>
						<code>query</code>: matches links whose title or URL contains the
						given text. Up to 255 characters.
					</li>
					<li>
						<code>collectionId</code>: returns only links from the given
						collection.
					</li>
					<li>
						<code>tagId</code>: returns only links with the given tag. Repeat it
						to return links that have all of the given tags.
					</li>
					<li>
						<code>favourite</code>: <code>true</code> or <code>false</code>.
					</li>
					<li>
						<code>forLater</code>: <code>true</code> or <code>false</code>.
					</li>
				</ul>
				<Pre>{`curl "https://api.url.space/v1/links?page=1&pageSize=50&forLater=true&tagId=TAG_ID_1&tagId=TAG_ID_2" \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": [
    {
      "id": "019a8f12-3c4d-7e5f-8a6b-1c2d3e4f5a6b",
      "title": "Example",
      "description": "An example link",
      "url": "https://example.com",
      "favourite": false,
      "forLater": true,
      "tags": [
        { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" },
        { "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9", "name": "web-dev" }
      ],
      "collection": { "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f", "name": "Reading list" },
      "createdAt": "2026-11-28T08:12:44.501223Z",
      "updatedAt": "2026-11-28T08:12:44.501223Z"
    },
    {
      "id": "019a8e07-9b1a-7c2d-9e3f-4a5b6c7d8e9f",
      "title": "Modern CSS layouts",
      "description": "A practical guide to grid and flexbox",
      "url": "https://example.org/css-layouts",
      "favourite": true,
      "forLater": true,
      "tags": [
        { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" },
        { "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9", "name": "web-dev" },
        { "id": "019a6d10-4a2b-7c3d-8e4f-5a6b7c8d9e0f", "name": "design" }
      ],
      "collection": null,
      "createdAt": "2026-11-21T19:03:10.087541Z",
      "updatedAt": "2026-11-25T07:30:02.664190Z"
    }
  ],
  "pagination": {
    "totalCount": 2,
    "pageSize": 50,
    "currentPage": 1,
    "totalPages": 1
  }
}`}</Pre>

				<Heading level={3} text="Get link" id="get-link" />
				<p>Gets a single link by its ID.</p>
				<Pre>{`curl https://api.url.space/v1/links/LINK_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a8f12-3c4d-7e5f-8a6b-1c2d3e4f5a6b",
    "title": "Example",
    "description": "An example link",
    "url": "https://example.com",
    "favourite": false,
    "forLater": true,
    "tags": [
      { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" },
      { "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9", "name": "web-dev" }
    ],
    "collection": { "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f", "name": "Reading list" },
    "createdAt": "2026-11-28T08:12:44.501223Z",
    "updatedAt": "2026-11-28T08:12:44.501223Z"
  }
}`}</Pre>

				<Heading level={3} text="Create link" id="create-link" />
				<p>
					Creates a new link. The request body accepts the following fields:
				</p>
				<ul>
					<li>
						<code>url</code> (required): an <code>http</code> or{" "}
						<code>https</code> URL, up to 2048 characters.
					</li>
					<li>
						<code>title</code> (required): between 3 and 255 characters.
					</li>
					<li>
						<code>description</code>: up to 512 characters.
					</li>
					<li>
						<code>collectionId</code>: ID of the collection the link belongs to.
					</li>
					<li>
						<code>tags</code>: an array of up to 10 tag names. Tags that don't
						exist yet are created. Names are 2 to 50 characters long and can
						contain lowercase letters, digits and single hyphens.
					</li>
					<li>
						<code>favourite</code>: <code>true</code> or <code>false</code>.
						Defaults to <code>false</code>.
					</li>
					<li>
						<code>forLater</code>: <code>true</code> or <code>false</code>.
						Defaults to <code>false</code>.
					</li>
				</ul>
				<Pre>{`curl -X POST https://api.url.space/v1/links \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com",
    "title": "Example",
    "description": "An example link",
    "tags": ["reading", "web-dev"],
    "forLater": true
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a8f12-3c4d-7e5f-8a6b-1c2d3e4f5a6b",
    "title": "Example",
    "description": "An example link",
    "url": "https://example.com",
    "favourite": false,
    "forLater": true,
    "tags": [
      { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" },
      { "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9", "name": "web-dev" }
    ],
    "collection": null,
    "createdAt": "2026-11-28T08:12:44.501223Z",
    "updatedAt": "2026-11-28T08:12:44.501223Z"
  }
}`}</Pre>

				<Heading level={3} text="Update link" id="update-link" />
				<p>
					Replaces a link with the values from the request body. It accepts the
					same fields as <a href="#create-link">create link</a>. Fields you
					leave out are reset to their defaults, so always send the full link.
				</p>
				<Pre>{`curl -X PUT https://api.url.space/v1/links/LINK_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com",
    "title": "Example (updated)",
    "description": "An example link",
    "tags": ["reading"],
    "favourite": true,
    "forLater": false
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a8f12-3c4d-7e5f-8a6b-1c2d3e4f5a6b",
    "title": "Example (updated)",
    "description": "An example link",
    "url": "https://example.com",
    "favourite": true,
    "forLater": false,
    "tags": [
      { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" }
    ],
    "collection": null,
    "createdAt": "2026-11-28T08:12:44.501223Z",
    "updatedAt": "2026-11-29T14:06:37.920815Z"
  }
}`}</Pre>

				<Heading level={3} text="Delete link" id="delete-link" />
				<p>Deletes a link by its ID. The request doesn't take a body.</p>
				<Pre>{`curl -X DELETE https://api.url.space/v1/links/LINK_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a8f12-3c4d-7e5f-8a6b-1c2d3e4f5a6b",
    "title": "Example (updated)",
    "description": "An example link",
    "url": "https://example.com",
    "favourite": true,
    "forLater": false,
    "tags": [
      { "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8", "name": "reading" }
    ],
    "collection": null,
    "createdAt": "2026-11-28T08:12:44.501223Z",
    "updatedAt": "2026-11-29T14:06:37.920815Z"
  }
}`}</Pre>

				<Heading level={2} text="Collections" id="collections" />

				<Heading level={3} text="List collections" id="list-collections" />
				<p>Lists all your collections.</p>
				<Pre>{`curl https://api.url.space/v1/collections \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": [
    {
      "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f",
      "name": "Reading list",
      "slug": "reading-list",
      "description": "Articles worth reading",
      "public": false,
      "password": null,
      "createdAt": "2026-09-05T12:40:18.334901Z",
      "updatedAt": "2026-09-05T12:40:18.334901Z",
      "count": 42
    },
    {
      "id": "019a4a55-6c7d-7e8f-a091-b2c3d4e5f6a7",
      "name": "Recipes",
      "slug": "recipes",
      "description": "",
      "public": true,
      "password": null,
      "createdAt": "2026-07-19T16:02:55.718264Z",
      "updatedAt": "2026-10-11T09:15:43.250077Z",
      "count": 17
    }
  ]
}`}</Pre>

				<Heading level={3} text="Get collection" id="get-collection" />
				<p>Gets a single collection by its ID.</p>
				<Pre>{`curl https://api.url.space/v1/collections/COLLECTION_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f",
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading",
    "public": false,
    "password": null,
    "createdAt": "2026-09-05T12:40:18.334901Z",
    "updatedAt": "2026-09-05T12:40:18.334901Z"
  }
}`}</Pre>

				<Heading level={3} text="Create collection" id="create-collection" />
				<p>
					Creates a new collection. The request body accepts the following
					fields:
				</p>
				<ul>
					<li>
						<code>name</code> (required): between 2 and 128 characters.
					</li>
					<li>
						<code>slug</code> (required): between 2 and 128 characters. Can
						contain lowercase letters, digits and single hyphens. It's used in
						the address of a public collection, so it must be unique.
					</li>
					<li>
						<code>description</code>: up to 1024 characters.
					</li>
					<li>
						<code>public</code>: <code>true</code> or <code>false</code>.
						Defaults to <code>false</code>. Making a collection public requires
						the Unlimited plan.
					</li>
					<li>
						<code>password</code>: between 6 and 64 characters. Protects a
						public collection with a password. It's ignored for private
						collections.
					</li>
				</ul>
				<Pre>{`curl -X POST https://api.url.space/v1/collections \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading"
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f",
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading",
    "public": false,
    "password": null,
    "createdAt": "2026-09-05T12:40:18.334901Z",
    "updatedAt": "2026-09-05T12:40:18.334901Z"
  }
}`}</Pre>

				<Heading level={3} text="Update collection" id="update-collection" />
				<p>
					Replaces a collection with the values from the request body. It
					accepts the same fields as{" "}
					<a href="#create-collection">create collection</a>. Fields you leave
					out are reset to their defaults, so always send the full collection.
				</p>
				<Pre>{`curl -X PUT https://api.url.space/v1/collections/COLLECTION_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading",
    "public": true,
    "password": "secret-password"
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f",
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading",
    "public": true,
    "password": "secret-password",
    "createdAt": "2026-09-05T12:40:18.334901Z",
    "updatedAt": "2026-11-29T14:11:02.475630Z"
  }
}`}</Pre>

				<Heading level={3} text="Delete collection" id="delete-collection" />
				<p>
					Deletes a collection by its ID. By default, the links in it are kept
					and removed from the collection. To delete them together with the
					collection, add the <code>cascade=true</code> query parameter.
				</p>
				<Pre>{`curl -X DELETE "https://api.url.space/v1/collections/COLLECTION_ID?cascade=true" \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a3f40-2b1c-7d4e-9f50-6a7b8c9d0e1f",
    "name": "Reading list",
    "slug": "reading-list",
    "description": "Articles worth reading",
    "public": true,
    "password": "secret-password",
    "createdAt": "2026-09-05T12:40:18.334901Z",
    "updatedAt": "2026-11-29T14:11:02.475630Z"
  }
}`}</Pre>

				<Heading level={2} text="Tags" id="tags" />
				<p>
					Tags are created automatically when you add them to a link. You can
					also create one on its own.
				</p>

				<Heading level={3} text="List tags" id="list-tags" />
				<p>Lists all your tags.</p>
				<Pre>{`curl https://api.url.space/v1/tags \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": [
    {
      "id": "019a5c21-7e8f-7a90-b1c2-d3e4f5a6b7c8",
      "name": "reading",
      "createdAt": "2026-06-02T07:55:31.120448Z",
      "updatedAt": "2026-06-02T07:55:31.120448Z",
      "count": 64
    },
    {
      "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9",
      "name": "web-dev",
      "createdAt": "2026-06-02T07:55:31.120448Z",
      "updatedAt": "2026-06-02T07:55:31.120448Z",
      "count": 38
    }
  ]
}`}</Pre>

				<Heading level={3} text="Create tag" id="create-tag" />
				<p>Creates a tag. The request body accepts the following fields:</p>
				<ul>
					<li>
						<code>name</code> (required): between 2 and 50 characters. Can
						contain lowercase letters, digits and single hyphens.
					</li>
				</ul>
				<Pre>{`curl -X POST https://api.url.space/v1/tags \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "web-dev"
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9",
    "name": "web-dev",
    "createdAt": "2026-06-02T07:55:31.120448Z",
    "updatedAt": "2026-06-02T07:55:31.120448Z"
  }
}`}</Pre>

				<Heading level={3} text="Update tag" id="update-tag" />
				<p>Renames a tag. The request body accepts the following fields:</p>
				<ul>
					<li>
						<code>name</code> (required): between 2 and 50 characters. Can
						contain lowercase letters, digits and single hyphens.
					</li>
				</ul>
				<Pre>{`curl -X PUT https://api.url.space/v1/tags/TAG_ID \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "web-dev"
  }'`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9",
    "name": "web-dev",
    "createdAt": "2026-06-02T07:55:31.120448Z",
    "updatedAt": "2026-11-29T14:18:26.009372Z"
  }
}`}</Pre>

				<Heading level={3} text="Delete tag" id="delete-tag" />
				<p>
					Deletes a tag by its ID. By default, the links that use it are kept
					and only the tag is removed from them. To delete those links too, add
					the <code>cascade=true</code> query parameter.
				</p>
				<Pre>{`curl -X DELETE "https://api.url.space/v1/tags/TAG_ID?cascade=true" \\
  -H "Authorization: Bearer YOUR_API_TOKEN"`}</Pre>
				<Pre>{`{
  "status": "ok",
  "data": {
    "id": "019a5c22-0f91-7b02-a2d3-e4f5a6b7c8d9",
    "name": "web-dev",
    "createdAt": "2026-06-02T07:55:31.120448Z",
    "updatedAt": "2026-11-29T14:18:26.009372Z"
  }
}`}</Pre>
			</Prose>
		</Docs>
	);
}
