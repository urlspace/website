import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { sources } from "#/parsers/index.tsx";
import type { ParsedBookmarks, ParsedCollection } from "#/parsers/types.ts";
import {
	type CollectionRow,
	collectionsQueryOptions,
} from "#/queries/collections.ts";
import { linksQueryKey } from "#/queries/links.ts";
import { type User, meQueryOptions } from "#/queries/me.ts";
import { type TagRow, tagsQueryOptions } from "#/queries/tags.ts";

import CopyBox from "../CopyBox/CopyBox.tsx";
import Form, { type SubmitHelpers } from "../Form/Form.tsx";
import Manual from "../Manual/Manual.tsx";

const focusOnMount = (el: HTMLElement | null) => el?.focus();

function FormImport() {
	const queryClient = useQueryClient();
	const { data: existingCollections } = useSuspenseQuery(
		collectionsQueryOptions,
	);
	const { data: existingTags } = useSuspenseQuery(tagsQueryOptions);
	const {
		data: { stats },
	} = useSuspenseQuery(meQueryOptions);
	const [sourceId, setSourceId] = useState("");
	const [parsed, setParsed] = useState<ParsedBookmarks | null>(null);
	const [imported, setImported] = useState<number | null>(null);
	const [parseError, setParseError] = useState<string | null>(null);

	async function parse(id: string, selected: Array<File>) {
		setImported(null);
		setParseError(null);
		const source = sources.find((s) => s.id === id);
		if (!source || selected.length === 0) {
			setParsed(null);
			return;
		}
		try {
			const [{ default: parser }, texts] = await Promise.all([
				source.load(),
				Promise.all(selected.map((file) => file.text())),
			]);
			setParsed(mergeParsed(texts.map(parser)));
		} catch {
			setParsed(null);
			setParseError(
				`This file couldn't be read. Make sure it's a bookmarks file exported from ${source.label}.`,
			);
		}
	}

	async function handleSubmit({ setError }: SubmitHelpers) {
		if (!parsed || parsed.links.length === 0) {
			setError("There are no links to import. Choose a different file.");
			return;
		}

		try {
			const res = await fetch(`${import.meta.env.VITE_API_URL}/tools/import`, {
				method: "POST",
				credentials: "include",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					collections: parsed.collections.map((collection) => ({
						...collection,
						slug: crypto.randomUUID(),
					})),
					links: parsed.links,
				}),
			});

			if (
				res.status === 401 &&
				((await res.clone().json()) as { data: string }).data === "unauthorized"
			) {
				window.location.reload();
				return;
			}

			if (!res.ok) {
				switch (res.status) {
					case 400:
						setError("Incorrect body.");
						break;
					case 409:
						setError(
							"One of the collections clashes with a collection created in the meantime. Try again.",
						);
						break;
					case 403: {
						const message = ((await res.json()) as { data: string }).data;
						if (message === "link limit reached") {
							setError(
								"This import would exceed the link limit on a free account. Remove some links from the file or upgrade your account.",
							);
						} else if (message === "collection limit reached") {
							setError(
								"This import would exceed the collection limit on a free account. Remove some folders from the file or upgrade your account.",
							);
						} else if (message === "tag limit reached") {
							setError(
								"This import would exceed the tag limit on a free account. Remove some tags from the file or upgrade your account.",
							);
						} else {
							setError("Something went wrong. Try again in a moment.");
						}
						break;
					}
					case 429:
						setError("Too many attempts. Try again in a moment.");
						break;
					default:
						setError("Something went wrong. Try again in a moment.");
				}
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: linksQueryKey }),
				queryClient.invalidateQueries({
					queryKey: collectionsQueryOptions.queryKey,
				}),
				queryClient.invalidateQueries({ queryKey: tagsQueryOptions.queryKey }),
				queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey }),
			]);

			setImported(parsed.links.length);
		} catch {
			setError("Something went wrong. Try again in a moment.");
		}
	}

	const source = sources.find((s) => s.id === sourceId);

	if (imported !== null) {
		return (
			<p tabIndex={-1} ref={focusOnMount}>
				Imported {imported} {imported === 1 ? "link" : "links"}.
			</p>
		);
	}

	return (
		<Form onSubmit={handleSubmit}>
			<Form.Select
				label="Import from browser or service"
				name="source"
				onChange={(value) => {
					setSourceId(value);
					setParsed(null);
					setParseError(null);
				}}
				value={sourceId}
				options={[
					...sources
						.filter((source) => source.kind === "browser")
						.map((source) => ({ name: source.label, value: source.id })),
					"hr",
					...sources
						.filter((source) => source.kind === "service")
						.map((source) => ({ name: source.label, value: source.id })),
					"hr",
					...sources
						.filter((source) => source.kind === "urlspace")
						.map((source) => ({ name: source.label, value: source.id })),
				]}
				placeholder="Choose a source"
				required
			/>
			{source && source.steps.length > 0 ? (
				<Manual steps={source.steps} />
			) : null}
			{source?.address ? (
				<CopyBox value={source.address} label="Bookmarks page address" />
			) : null}
			{sourceId ? (
				<Form.FileInput
					key={sourceId}
					label="Bookmarks file"
					name="file"
					accept=".html,.htm,text/html"
					multiple
					onChange={(selected) => {
						parse(sourceId, selected);
					}}
					required
				/>
			) : null}
			{parseError ? <Form.Warning>{parseError}</Form.Warning> : null}
			{parsed ? (
				<ImportAction
					parsed={parsed}
					stats={stats}
					existingCollections={existingCollections}
					existingTags={existingTags}
				/>
			) : null}
		</Form>
	);
}

function ImportAction({
	parsed,
	stats,
	existingCollections,
	existingTags,
}: {
	parsed: ParsedBookmarks;
	stats: User["stats"];
	existingCollections: Array<CollectionRow>;
	existingTags: Array<TagRow>;
}) {
	if (parsed.links.length === 0) {
		return (
			<Form.Warning>
				There are no links to import in this file. Choose a different file.
			</Form.Warning>
		);
	}

	const existingCollectionNames = new Set(
		existingCollections.map((collection) => collection.name.toLowerCase()),
	);
	const existingTagNames = new Set(existingTags.map((tag) => tag.name));
	const newCollections = parsed.collections.filter(
		(collection) => !existingCollectionNames.has(collection.name.toLowerCase()),
	).length;
	const newTags = parsed.tags.filter(
		(tag) => !existingTagNames.has(tag),
	).length;

	const exceeded = [
		["links", parsed.links.length, stats.linksCount, stats.linksLimit],
		[
			"collections",
			newCollections,
			stats.collectionsCount,
			stats.collectionsLimit,
		],
		["tags", newTags, stats.tagsCount, stats.tagsLimit],
	] as const;
	const overLimit = exceeded.filter(
		([, added, count, limit]) =>
			limit !== null && added > 0 && count + added > limit,
	);

	if (overLimit.length === 0) {
		const destinations = new Set(
			parsed.links.map((link) => link.collection?.toLowerCase()),
		);
		const matchingCollections = existingCollections.filter((collection) =>
			destinations.has(collection.name.toLowerCase()),
		);
		const hasPublicDestination = matchingCollections.some(
			(collection) => collection.public && collection.password === null,
		);
		const matchingNames = matchingCollections.map(
			(collection) => `“${collection.name}”`,
		);

		return (
			<>
				{parsed.skipped.length > 0 ? (
					<Form.Warning>
						{parsed.skipped.length === 1
							? "1 bookmark can't be imported because url.space doesn't support this type of link."
							: `${parsed.skipped.length} bookmarks can't be imported because url.space doesn't support these types of links.`}
					</Form.Warning>
				) : null}
				{hasPublicDestination ? (
					<Form.Warning>
						Your import includes folders with the same names as collections in
						your account ({listFormat.format(matchingNames)}). The bookmarks
						from those folders will be added to the matching collections. Anyone
						can view bookmarks added to a public collection.
					</Form.Warning>
				) : null}
				<Form.Submit text={importText(parsed)} textLoading="Importing..." />
			</>
		);
	}

	const limited = exceeded.filter(([, , , limit]) => limit !== null);
	const limits = limited.map(([name, , , limit]) => `${limit} ${name}`);
	const totals = limited.map(
		([name, added, count]) => `${count + added} ${name}`,
	);

	return (
		<Form.Warning>
			A free account is limited to {listFormat.format(limits)}. Your import
			would exceed these limits ({listFormat.format(totals)}). Import a smaller collection or
			upgrade your account.
		</Form.Warning>
	);
}

const listFormat = new Intl.ListFormat("en-GB", {
	style: "long",
	type: "conjunction",
});

function mergeParsed(list: Array<ParsedBookmarks>): ParsedBookmarks {
	const collections = new Map<string, ParsedCollection>();
	for (const collection of list.flatMap((parsed) => parsed.collections)) {
		const key = collection.name.toLowerCase();
		if (!collections.has(key)) {
			collections.set(key, collection);
		}
	}

	return {
		links: list.flatMap((parsed) => parsed.links),
		collections: [...collections.values()],
		tags: [...new Set(list.flatMap((parsed) => parsed.tags))],
		skipped: list.flatMap((parsed) => parsed.skipped),
	};
}

function importText(parsed: ParsedBookmarks) {
	const parts = [
		[parsed.links.length, "link", "links"],
		[parsed.collections.length, "collection", "collections"],
		[parsed.tags.length, "tag", "tags"],
	] as const;
	const counts = parts
		.filter(([count]) => count > 0)
		.map(([count, one, many]) => `${count} ${count === 1 ? one : many}`);

	if (counts.length === 0) {
		return "Import";
	}

	if (counts.length === 1) {
		return `Import ${counts[0]}`;
	}

	return `Import ${counts.slice(0, -1).join(", ")} and ${counts.at(-1)}`;
}

export default FormImport;
