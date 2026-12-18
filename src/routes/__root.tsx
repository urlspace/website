import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	redirect,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest } from "@tanstack/react-start/server";
import { useEffect } from "react";

import {
	Footer,
	Heading,
	Page,
	PixelGame,
	PublicHeader,
	Stack,
} from "#/components/index.ts";
import useTheme from "#/hooks/useTheme.ts";
import { reloadOnPreloadError } from "#/utils/reloadOnPreloadError.ts";
import { toPublicUrl } from "#/utils/toPublicUrl.ts";
import { hasSeparateDashboard } from "#/utils/urls.ts";

import appCss from "../styles.css?url";

// Also reports the origin the request arrived on. Server functions run on the
// host the visitor is on, so this works for page loads and client navigation.
const checkSession = createServerFn().handler(() => ({
	hasSession: getCookie("session") !== undefined,
	origin: new URL(getRequest().url).origin,
}));

export const Route = createRootRouteWithContext<{
	hasSession: boolean;
	queryClient: QueryClient;
}>()({
	// Links already point at the right host (see the router's rewrite). This
	// catches addresses typed or shared on the wrong host, like
	// url.space/dashboard or my.url.space/dashboard, and sends them to the one
	// canonical address. Locally both hosts are the same and nothing redirects.
	beforeLoad: async ({ location }) => {
		const { hasSession, origin } = await checkSession();
		if (hasSeparateDashboard) {
			const current = new URL(location.publicHref, origin);
			const canonical = toPublicUrl(new URL(location.href, origin));
			if (current.href !== canonical.href) {
				throw redirect({ href: canonical.href });
			}
		}
		return { hasSession };
	},
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
	errorComponent: GenericError,
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, viewport-fit=cover",
			},
			{
				name: "author",
				content: "Pawel Grzybek - https://pawelgrzybek.com/",
			},
			{
				property: "og:title",
				content:
					"url.space | A bookmarking service for people who love the web",
			},
			{
				property: "og:url",
				content: "https://url.space",
			},
			{
				property: "og:type",
				content: "website",
			},
			{
				property: "og:description",
				content:
					"A bookmarking service for people who love the web. Save, organise and share links. Open source, no ads, no tracking, no AI. Free for everyday use, unlimited for a small fee.",
			},
			{
				property: "og:image",
				content: "/og.jpg",
			},
			{
				title: "url.space | A bookmarking service for people who love the web",
			},
			{
				name: "description",
				content:
					"A bookmarking service for people who love the web. Save, organise and share links. Open source, no ads, no tracking, no AI. Free for everyday use, unlimited for a small fee.",
			},
			{
				name: "fediverse:creator",
				content: "@urlspace@mastodon.social",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			// Local development gets an orange icon, so its tabs stand out from
			// production ones.
			...(import.meta.env.DEV
				? [
						{
							rel: "icon",
							href: "/favicon-dev.svg",
							type: "image/svg+xml",
						},
					]
				: [
						{
							rel: "icon",
							href: "/favicon.ico",
							sizes: "16x16 32x32",
						},
						{
							rel: "icon",
							href: "/favicon.svg",
							type: "image/svg+xml",
							sizes: "any",
						},
					]),
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png",
			},
			{
				rel: "manifest",
				href: "/manifest.json",
			},
		],
	}),
});

function NotFound() {
	return (
		<ErrorPage title="Not found">
			<p>
				Lost? Good time to practise your Vim motions. Move with <kbd>h</kbd>,{" "}
				<kbd>j</kbd>, <kbd>k</kbd> and <kbd>l</kbd>, press <kbd>Space</kbd> to
				fill a square, and draw "url" to find your way home.
			</p>
			<PixelGame />
		</ErrorPage>
	);
}

function GenericError() {
	return <ErrorPage title="Something went wrong" />;
}

function ErrorPage({
	title,
	children,
}: {
	title: string;
	children?: React.ReactNode;
}) {
	const { hasSession } = Route.useRouteContext();

	return (
		<Page>
			<Page.Header>
				<PublicHeader hasSession={hasSession} />
			</Page.Header>
			<Page.Main>
				<Stack>
					<Heading level={1} text={title} />
					{children}
				</Stack>
			</Page.Main>
			<Page.Footer>
				<Footer />
			</Page.Footer>
		</Page>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	const [theme] = useTheme();

	useEffect(() => {
		window.addEventListener("vite:preloadError", reloadOnPreloadError);
		return () => {
			window.removeEventListener("vite:preloadError", reloadOnPreloadError);
		};
	}, []);

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta
					name="color-scheme"
					content={theme === "system" ? "light dark" : theme}
				/>
				{theme === "system" ? (
					<>
						<meta
							name="theme-color"
							content="#fefbf8"
							media="(prefers-color-scheme: light)"
						/>
						<meta
							name="theme-color"
							content="#0f0f13"
							media="(prefers-color-scheme: dark)"
						/>
					</>
				) : (
					<meta
						name="theme-color"
						content={theme === "dark" ? "#0f0f13" : "#fefbf8"}
					/>
				)}
				<HeadContent />
			</head>
			<body>
				{children}
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
