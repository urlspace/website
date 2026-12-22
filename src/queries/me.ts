import { queryOptions } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest } from "@tanstack/react-start/server";

import { clearSession } from "#/queries/session.ts";
import { getOriginAuthHeaders } from "#/utils/getOriginAuthHeaders.ts";

export type User = {
	id: string;
	email: string;
	username: string;
	displayName: string;
	isAdmin: boolean;
	isUnlimited: boolean;
	createdAt: string;
	updatedAt: string;
	stats: {
		linksCount: number;
		linksLimit: number | null;
		collectionsCount: number;
		collectionsLimit: number | null;
		tagsCount: number;
		tagsLimit: number | null;
	};
};

const getUser = createServerFn().handler(async () => {
	const cookie = getRequest().headers.get("cookie") ?? "";
	const res = await fetch(`${import.meta.env.VITE_API_URL}/me`, {
		headers: { cookie, ...getOriginAuthHeaders() },
	});
	for (const c of res.headers.getSetCookie()) {
		appendResponseHeader("set-cookie", c);
	}
	if (res.status === 401) {
		await clearSession();
		throw redirect({
			to: "/auth/signin",
			reloadDocument: true,
			replace: true,
		});
	}
	if (!res.ok) throw new Error(`/me failed: ${res.status}`);
	const json = (await res.json()) as { data: User };
	return json.data;
});

export const meQueryOptions = queryOptions({
	queryKey: ["me"],
	queryFn: () => getUser(),
	staleTime: 0,
});
