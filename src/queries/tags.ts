import { queryOptions } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest } from "@tanstack/react-start/server";

import { clearSession } from "#/queries/session.ts";
import { getOriginAuthHeaders } from "#/utils/getOriginAuthHeaders.ts";

export type TagRow = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
	count: number;
};

const getTags = createServerFn().handler(async () => {
	const cookie = getRequest().headers.get("cookie") ?? "";
	const res = await fetch(`${import.meta.env.VITE_API_URL}/tags`, {
		headers: { cookie, ...getOriginAuthHeaders() },
	});
	for (const c of res.headers.getSetCookie()) {
		appendResponseHeader("set-cookie", c);
	}
	if (
		res.status === 401 &&
		((await res.clone().json()) as { data: string }).data === "unauthorized"
	) {
		await clearSession();
		throw redirect({
			to: "/auth/signin",
			reloadDocument: true,
			replace: true,
		});
	}
	if (!res.ok) throw new Error(`/tags failed: ${res.status}`);
	const json = (await res.json()) as { data: TagRow[] };
	return json.data ?? [];
});

export const tagsQueryOptions = queryOptions({
	queryKey: ["tags"],
	queryFn: () => getTags(),
	staleTime: 5 * 60 * 1000,
});
