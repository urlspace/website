import { queryOptions } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest } from "@tanstack/react-start/server";

import { clearSession } from "#/queries/session.ts";
import { getOriginAuthHeaders } from "#/utils/getOriginAuthHeaders.ts";

export type TokenRow = {
	id: string;
	description: string;
	tokenSuffix: string;
	lastUsedAt: string;
	createdAt: string;
	updatedAt: string;
};

const getTokens = createServerFn().handler(async () => {
	const cookie = getRequest().headers.get("cookie") ?? "";
	const res = await fetch(`${import.meta.env.VITE_API_URL}/tokens`, {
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
	if (!res.ok) throw new Error(`/tokens failed: ${res.status}`);
	const json = (await res.json()) as { data: TokenRow[] };
	return json.data;
});

export const tokensQueryKey = ["tokens"] as const;

export const tokensQueryOptions = queryOptions({
	queryKey: tokensQueryKey,
	queryFn: () => getTokens(),
	staleTime: 0,
});
