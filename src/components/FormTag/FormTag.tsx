import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { linksQueryKey } from "#/queries/links.ts";
import { meQueryOptions } from "#/queries/me.ts";
import { type TagRow, tagsQueryOptions } from "#/queries/tags.ts";

import Form, { type SubmitHelpers } from "../Form/Form.tsx";

// Mirrors the backend's tag name rule: lowercase letters/digits/hyphens,
// 2-50 chars, no leading/trailing or consecutive hyphens. Each hyphen must
// be followed by an alnum run, so "-tag", "tag-", "ta--g" can't match.
const tagNamePattern = "(?=.{2,50}$)[a-z0-9]+(-[a-z0-9]+)*";

function FormTag({
	onClose,
	onRenamed,
	tag,
	tags,
}: {
	onClose: () => void;
	onRenamed?: (name: string) => void;
	tag?: {
		id: string;
		name: string;
	};
	tags: Array<{
		id: string;
		name: string;
	}>;
}) {
	const queryClient = useQueryClient();
	const {
		data: { stats },
	} = useSuspenseQuery(meQueryOptions);
	const isEdit = !!tag;
	const duplicateNameError = "You already have a tag with that name.";
	const tagLimitError =
		"You've reached the tag limit on a free account. Delete a tag or upgrade your account.";

	const [name, setName] = useState(tag?.name ?? "");

	async function handleSubmit({ setError }: SubmitHelpers) {
		if (
			!isEdit &&
			stats.tagsLimit !== null &&
			stats.tagsCount >= stats.tagsLimit
		) {
			setError(tagLimitError);
			return;
		}

		// Catch duplicate names, but allow keeping the existing tag name.
		if (
			tags.some(
				(t) =>
					t.id !== tag?.id &&
					t.name.toLowerCase() === name.trim().toLowerCase(),
			)
		) {
			setError(duplicateNameError);
			return;
		}

		try {
			const res = await fetch(
				isEdit
					? `${import.meta.env.VITE_API_URL}/tags/${tag.id}`
					: `${import.meta.env.VITE_API_URL}/tags`,
				{
					method: isEdit ? "PUT" : "POST",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ name: name.trim() }),
				},
			);

			// Reload so the route guard can clear the invalid session and cached data.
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
						setError(duplicateNameError);
						break;
					case 403:
						setError(
							((await res.json()) as { data: string }).data ===
								"tag limit reached"
								? tagLimitError
								: "Something went wrong. Try again in a moment.",
						);
						break;
					case 429:
						setError("Too many attempts. Try again in a moment.");
						break;
					default:
						setError("Something went wrong. Try again in a moment.");
				}
				return;
			}

			// The cached list gets the new name before onRenamed rewrites the
			// search query, so the query never points at a name the list lacks.
			const newName = name.trim();
			if (isEdit && newName !== tag.name) {
				queryClient.setQueryData<TagRow[]>(tagsQueryOptions.queryKey, (old) =>
					old?.map((t) => (t.id === tag.id ? { ...t, name: newName } : t)),
				);
				onRenamed?.(newName);
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: tagsQueryOptions.queryKey }),
				isEdit
					? queryClient.invalidateQueries({ queryKey: linksQueryKey })
					: queryClient.invalidateQueries({
							queryKey: meQueryOptions.queryKey,
						}),
			]);

			onClose();
		} catch {
			setError("Something went wrong. Try again in a moment.");
		}
	}

	return (
		<Form onSubmit={handleSubmit}>
			<Form.Input
				autoFocus
				label="Tag name"
				name="tag-name"
				onChange={(value) => setName(value.toLowerCase().replace(/\s/g, "-"))}
				placeholder="system-design"
				required
				type="text"
				value={name}
				minLength={2}
				maxLength={50}
				pattern={tagNamePattern}
				autoCapitalize="none"
				autoCorrect="off"
				spellCheck={false}
				description="Lowercase letters, numbers and hyphens only. 2 to 50 characters."
			/>
			<Form.Submit
				text={isEdit ? "Save changes" : "Add new tag"}
				textLoading={isEdit ? "Saving..." : "Adding..."}
			/>
		</Form>
	);
}

export default FormTag;
