import { describe, expect, test } from "vite-plus/test";

import bookmarksHtml from "./fixtures/linkding-bookmarks.html?raw";
import parseLinkding from "./linkding.ts";

function link(url: string) {
	return parseLinkding(bookmarksHtml).links.find((l) => l.url === url);
}

describe("Linkding bookmarks", () => {
	test("links have no collection and are not favourites", () => {
		expect(parseLinkding(bookmarksHtml).collections).toEqual([]);
		expect(link("https://example.com/")).toMatchObject({
			collection: null,
			favourite: false,
		});
	});

	test("TOREAD becomes forLater", () => {
		expect(link("https://example.com/")?.forLater).toBe(true);
		expect(link("https://example.com/archived")?.forLater).toBe(false);
	});

	test("ADD_DATE becomes createdAt", () => {
		expect(link("https://example.com/")?.createdAt).toBe(
			"2023-11-14T22:13:20.000Z",
		);
	});

	test("comma-separated tags are slugified without duplicates", () => {
		expect(link("https://example.com/")?.tags).toEqual(["blog", "web-dev"]);
	});

	test("archived tag is dropped", () => {
		expect(link("https://example.com/archived")?.tags).toEqual(["refs"]);
	});

	test("all tags are collected without duplicates", () => {
		expect(parseLinkding(bookmarksHtml).tags).toEqual([
			"blog",
			"web-dev",
			"refs",
		]);
	});

	test("DD becomes the description and notes markers are removed", () => {
		expect(link("https://example.com/")?.description).toBe(
			"Short description",
		);
		expect(link("https://example.com/notes")?.description).toBe(
			"Description Some notes",
		);
		expect(link("https://example.com/only-notes")?.description).toBe(
			"Just notes",
		);
		expect(link("https://example.com/archived")?.description).toBe("");
	});

	test("empty title falls back to the URL", () => {
		expect(link("https://example.com/untitled")?.title).toBe(
			"https://example.com/untitled",
		);
	});

	test("unsupported URLs are skipped", () => {
		expect(parseLinkding(bookmarksHtml).skipped).toEqual([
			{
				url: "javascript:alert(1)",
				title: "Bookmarklet",
				reason: "only http and https URLs are supported",
			},
		]);
	});
});
