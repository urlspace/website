import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Form, type SubmitHelpers } from "#/components";
import { meQueryOptions } from "#/queries/me.ts";

function FormDisplayName({
	onClose,
	displayName,
}: {
	onClose: () => void;
	displayName: string;
}) {
	const queryClient = useQueryClient();

	const [value, setValue] = useState(displayName);

	async function handleSubmit({ setError }: SubmitHelpers) {
		const trimmedValue = value.trim();
		if (trimmedValue.length < 1) {
			setError("Display name is required.");
			return;
		}

		try {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/me/update-display-name`,
				{
					method: "POST",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ displayName: trimmedValue }),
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
						setError("Please check your input and try again.");
						break;
					case 429:
						setError("Too many attempts. Try again in a moment.");
						break;
					default:
						setError("Something went wrong. Try again in a moment.");
				}
				return;
			}

			await queryClient.invalidateQueries({
				queryKey: meQueryOptions.queryKey,
			});

			onClose();
		} catch {
			setError("Something went wrong. Try again in a moment.");
		}
	}

	return (
		<Form onSubmit={handleSubmit}>
			<p>
				Your display name appears under the title of your public collections and
				on your public profile page. Public collections are an Unlimited
				feature, so on the Free plan your display name isn't shown anywhere.
			</p>
			<Form.Input
				autoFocus
				autoComplete="nickname"
				label="Display name"
				name="display-name"
				onChange={setValue}
				placeholder="Sylvester Gardenzio Stallone"
				required
				type="text"
				value={value}
				minLength={1}
				maxLength={50}
				pattern="[^\p{Cc}]{1,50}"
				description="1 to 50 characters."
			/>
			<Form.Submit text="Save changes" textLoading="Saving..." />
		</Form>
	);
}

export default FormDisplayName;
