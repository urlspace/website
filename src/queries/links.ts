import { queryOptions } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest } from "@tanstack/react-start/server";

import { clearSession } from "#/queries/session.ts";
import { getOriginAuthHeaders } from "#/utils/getOriginAuthHeaders.ts";

export type LinkRow = {
	id: string;
	title: string;
	description: string;
	url: string;
	tags: Array<{
		id: string;
		name: string;
	}>;
	collection: {
		id: string;
		name: string;
	} | null;
	favourite: boolean;
	forLater: boolean;
	createdAt: string;
	updatedAt: string;
};

export type Pagination = {
	totalCount: number;
	pageSize: number;
	currentPage: number;
	totalPages: number;
};

export type LinksResponse = {
	data: LinkRow[];
	pagination: Pagination;
	meta: { durationMs: number };
};

export type LinkFilters = {
	page: number;
	query?: string;
	collectionId?: string;
	tagIds?: string[];
	favourite?: true;
	forLater?: true;
};

const getLinks = createServerFn()
	// Identity validator — only used to type the handler input. Runtime
	// validation lives on the API; this layer just forwards.
	.validator((filters: LinkFilters) => filters)
	.handler(async ({ data: filters }) => {
		const cookie = getRequest().headers.get("cookie") ?? "";
		const params = new URLSearchParams();
		params.set("page", String(filters.page));
		if (filters.query) params.set("query", filters.query);
		if (filters.collectionId) params.set("collectionId", filters.collectionId);
		if (filters.favourite) params.set("favourite", "true");
		if (filters.forLater) params.set("forLater", "true");
		if (filters.tagIds) {
			for (const id of filters.tagIds) params.append("tagId", id);
		}
		const start = performance.now();
		const res = await fetch(`${import.meta.env.VITE_API_URL}/links?${params}`, {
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
		if (!res.ok) throw new Error(`/links failed: ${res.status}`);
		const json = (await res.json()) as {
			data: LinkRow[];
			pagination: Pagination;
		};
		return {
			...json,
			meta: { durationMs: Math.round(performance.now() - start) },
		};
	});

export const linksQueryKey = ["links"] as const;

export const linksQueryOptions = (filters: LinkFilters) => {
	// Normalize tagIds order so different click sequences land on the same cache key.
	const normalized: LinkFilters = filters.tagIds
		? { ...filters, tagIds: [...filters.tagIds].sort() }
		: filters;
	return queryOptions({
		queryKey: [...linksQueryKey, normalized],
		queryFn: () => getLinks({ data: normalized }),
		staleTime: 5 * 60 * 1000,
	});
};
