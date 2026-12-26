import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { ButtonAction, DashboardMenu } from "#/components";
import { collectionsQueryOptions } from "#/queries/collections.ts";
import {
	type LinkFilters,
	type LinkRow,
	type LinksResponse,
	linksQueryKey,
} from "#/queries/links.ts";
import { meQueryOptions } from "#/queries/me.ts";
import { tagsQueryOptions } from "#/queries/tags.ts";
import { formatDate } from "#/utils/formatDate.ts";

import styles from "./LinkCard.module.css";

// Because 7 is the best number 🫶
const HOLD_TO_DELETE_MS = 777;

function highlight(text: string, query: string): React.ReactNode {
	const needle = query.trim();
	if (!needle) return text;
	// Escape regex metacharacters so a search like "C++" doesn't blow up.
	const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	// Capturing group: split returns [before, match, between, match, ..., after].
	// Even indices are non-matches, odd indices are the matches.
	const parts = text.split(new RegExp(`(${escaped})`, "gi"));
	return parts.map((part, i) =>
		i % 2 === 1 ? <mark key={i}>{part}</mark> : part,
	);
}

function LinkCard({
	link,
	onTagClick,
	onCollectionClick,
	onEdit,
	onError,
	query,
}: {
	link: LinkRow;
	onTagClick: (tagId: string) => void;
	onCollectionClick: (collectionId: string) => void;
	onEdit: (link: LinkRow) => void;
	onError: (message: string | null) => void;
	query: string;
}) {
	const queryClient = useQueryClient();

	const updateLink = useMutation({
		mutationFn: async (patch: { favourite?: boolean; forLater?: boolean }) => {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/links/${link.id}`,
				{
					method: "PUT",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						title: link.title,
						description: link.description,
						url: link.url,
						favourite: link.favourite,
						forLater: link.forLater,
						tags: link.tags.map((t) => t.name),
						collectionId: link.collection?.id ?? null,
						...patch,
					}),
				},
			);
			// Reload so the route guard can clear the invalid session and cached data.
			if (
				res.status === 401 &&
				((await res.clone().json()) as { data: string }).data === "unauthorized"
			) {
				window.location.reload();
				throw new Error("Session expired.");
			}

			if (!res.ok)
				throw new Error(`PUT /links/${link.id} failed: ${res.status}`);
		},
		onMutate: () => onError(null),
		onError: () =>
			onError("This link couldn't be updated. Try again in a moment."),
		onSuccess: (_, patch) => {
			queryClient.setQueriesData<LinksResponse>(
				{ queryKey: linksQueryKey },
				(old) =>
					old && {
						...old,
						data: old.data.map((l) =>
							l.id === link.id ? { ...l, ...patch } : l,
						),
					},
			);
			void queryClient.invalidateQueries({
				queryKey: linksQueryKey,
				refetchType: "none",
			});
			return queryClient.invalidateQueries({
				queryKey: linksQueryKey,
				predicate: (query) => {
					const filters = query.queryKey[1] as LinkFilters | undefined;
					return Boolean(filters?.favourite || filters?.forLater);
				},
			});
		},
	});

	const deleteLink = useMutation({
		mutationFn: async () => {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/links/${link.id}`,
				{
					method: "DELETE",
					credentials: "include",
				},
			);
			// Reload so the route guard can clear the invalid session and cached data.
			if (
				res.status === 401 &&
				((await res.clone().json()) as { data: string }).data === "unauthorized"
			) {
				window.location.reload();
				throw new Error("Session expired.");
			}

			if (!res.ok)
				throw new Error(`DELETE /links/${link.id} failed: ${res.status}`);
		},
		onMutate: () => onError(null),
		onError: () =>
			onError("This link couldn't be deleted. Try again in a moment."),
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: linksQueryKey }),
				link.tags.length > 0
					? queryClient.invalidateQueries({
							queryKey: tagsQueryOptions.queryKey,
						})
					: null,
				link.collection
					? queryClient.invalidateQueries({
							queryKey: collectionsQueryOptions.queryKey,
						})
					: null,
				queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey }),
			]),
	});

	const { mutate: mutateDeleteLink } = deleteLink;
	// Only a delete dims the card. Favourite and For later flip straight away
	// (see below), so an update in flight shows no loading state.
	const isDeleting = deleteLink.isPending;
	const isPending = updateLink.isPending || isDeleting;
	const [isHolding, setIsHolding] = useState(false);
	const [isHoldComplete, setIsHoldComplete] = useState(false);

	// Hold-to-delete: deletes after HOLD_TO_DELETE_MS of holding d. Window blur
	// cancels, since the keyup would never arrive.
	useEffect(() => {
		if (!isHolding) {
			return;
		}
		const timeout = window.setTimeout(() => {
			setIsHolding(false);
			setIsHoldComplete(true);
			mutateDeleteLink(undefined, {
				onError: () => setIsHoldComplete(false),
			});
		}, HOLD_TO_DELETE_MS);
		function cancel() {
			setIsHolding(false);
		}
		window.addEventListener("blur", cancel);
		return () => {
			window.clearTimeout(timeout);
			window.removeEventListener("blur", cancel);
		};
	}, [isHolding, mutateDeleteLink]);

	const { collection, id, url, title, description, createdAt, tags } = link;
	const urlScheme = url.match(/^https?:\/\//i)?.[0] ?? "";
	// While an update is in flight, show the value being sent, so the buttons
	// flip straight away instead of after the server responds. If it fails,
	// the update stops being pending and the stored value comes back.
	const pendingUpdate = updateLink.isPending ? updateLink.variables : undefined;
	const favourite = pendingUpdate?.favourite ?? link.favourite;
	const forLater = pendingUpdate?.forLater ?? link.forLater;

	// One update at a time: presses while one is in flight are ignored.
	function updateFlags(patch: { favourite?: boolean; forLater?: boolean }) {
		if (updateLink.isPending) {
			return;
		}
		updateLink.mutate(patch);
	}
	const titleRef = useRef<HTMLAnchorElement>(null);

	function handleClick(e: React.MouseEvent<HTMLElement>) {
		if (
			(e.target as HTMLElement).closest(
				"a, button, input, select, textarea, label, summary",
			)
		) {
			return;
		}
		titleRef.current?.focus({ preventScroll: true, focusVisible: true });
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || isPending) {
			return;
		}
		switch (e.key) {
			case "f":
				updateFlags({ favourite: !favourite });
				break;
			case "l":
				updateFlags({ forLater: !forLater });
				break;
			case "e":
				onEdit(link);
				break;
			case "d":
				setIsHolding(true);
				break;
			default:
				return;
		}
		e.preventDefault();
	}

	function handleKeyUp(e: React.KeyboardEvent<HTMLElement>) {
		if (e.key.toLowerCase() === "d") {
			setIsHolding(false);
		}
	}

	// Cancel the hold when focus leaves the card (j/k, Tab, click), otherwise
	// the d keyup lands elsewhere and the card we left gets deleted.
	function handleBlur(e: React.FocusEvent<HTMLElement>) {
		if (!e.currentTarget.contains(e.relatedTarget)) {
			setIsHolding(false);
		}
	}

	return (
		// oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
		<article
			className={[styles.link, isDeleting && styles.linkLoading]
				.filter(Boolean)
				.join(" ")}
			aria-labelledby={id}
			aria-busy={isDeleting || undefined}
			style={{ "--hold-ms": `${HOLD_TO_DELETE_MS}ms` } as React.CSSProperties}
			onClick={handleClick}
			onKeyDown={handleKeyDown}
			onKeyUp={handleKeyUp}
			onBlur={handleBlur}
		>
			<div>
				<h2 id={id} className={styles.title}>
					<a
						ref={titleRef}
						href={url}
						target="_blank"
						rel="noreferrer"
						aria-description="Opens in a new tab"
					>
						{highlight(title, query)}
					</a>
				</h2>
				<p className={styles.url}>
					{urlScheme}
					{highlight(url.slice(urlScheme.length), query)}
				</p>
			</div>

			{description.trim().length > 0 ? (
				<p className={styles.description}>{description}</p>
			) : null}

			<div className={styles.meta}>
				<dl>
					<div className={styles.metaItem}>
						<dt>{"Added: "}</dt>
						<dd>
							<time dateTime={createdAt}>{formatDate(createdAt)}</time>
						</dd>
					</div>

					{collection ? (
						<div className={styles.metaItem}>
							<dt>{"Collection: "}</dt>
							<dd>
								<button
									type="button"
									className={styles.metaButton}
									aria-description="Show all links in this collection"
									aria-disabled={isDeleting || undefined}
									onClick={
										isDeleting
											? undefined
											: () => onCollectionClick(collection.id)
									}
								>
									{collection.name}
								</button>
							</dd>
						</div>
					) : null}

					{tags.length > 0 ? (
						<div className={styles.metaItem}>
							<dt>{"Tags: "}</dt>
							<dd>
								<ul className={styles.tags}>
									{tags.map((tag) => (
										<li key={tag.id} className={styles.tag}>
											<button
												type="button"
												className={styles.metaButton}
												aria-description="Show all links with this tag"
												aria-disabled={isDeleting || undefined}
												onClick={
													isDeleting ? undefined : () => onTagClick(tag.id)
												}
											>
												{tag.name}
											</button>
										</li>
									))}
								</ul>
							</dd>
						</div>
					) : null}
				</dl>

				<DashboardMenu>
					<DashboardMenu.Li>
						<ButtonAction
							ariaPressed={favourite}
							ariaLabel={`Favourite "${title}"`}
							ariaKeyShortcuts="f"
							disabled={isDeleting}
							onClick={() => updateFlags({ favourite: !favourite })}
							text="Favourite"
						/>
					</DashboardMenu.Li>
					<DashboardMenu.Li>
						<ButtonAction
							ariaPressed={forLater}
							ariaLabel={`For later "${title}"`}
							ariaKeyShortcuts="l"
							disabled={isDeleting}
							onClick={() => updateFlags({ forLater: !forLater })}
							text="For later"
						/>
					</DashboardMenu.Li>
					<DashboardMenu.Li>
						<ButtonAction
							text="Edit"
							ariaLabel={`Edit "${title}"`}
							ariaKeyShortcuts="e"
							disabled={isDeleting}
							onClick={() => onEdit(link)}
						/>
					</DashboardMenu.Li>
					<DashboardMenu.Li>
						<ButtonAction
							text="Delete"
							ariaLabel={`Delete "${title}"`}
							ariaKeyShortcuts="d"
							disabled={isDeleting}
							onClick={() => deleteLink.mutate()}
							destructive
							holding={isHolding || isHoldComplete}
						/>
					</DashboardMenu.Li>
				</DashboardMenu>
			</div>
		</article>
	);
}

export default LinkCard;
