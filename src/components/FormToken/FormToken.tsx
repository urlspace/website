import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { tokensQueryKey } from "#/queries/tokens.ts";

import { CopyBox, Stack } from "..";
import { ButtonBiggie } from "../ButtonBiggie/ButtonBiggie.tsx";
import Form, { type SubmitHelpers } from "../Form/Form.tsx";

const focusOnMount = (el: HTMLElement | null) => el?.focus();

function FormToken({ email, onClose }: { email: string; onClose: () => void }) {
	const queryClient = useQueryClient();

	const [password, setPassword] = useState("");
	const [description, setDescription] = useState("");
	const [rawToken, setRawToken] = useState<string | null>(null);

	async function handleSubmit({ setError }: SubmitHelpers) {
		try {
			const res = await fetch(`${import.meta.env.VITE_API_URL}/tokens`, {
				method: "POST",
				credentials: "include",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ password, description: description.trim() }),
			});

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
					case 401:
						// Incorrect passwords keep the session; "unauthorized" reloads above.
						setError("Incorrect password.");
						break;
					case 409:
						setError(
							"You've reached the token limit. Remove an unused token first.",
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

			const json = (await res.json()) as { data: string };
			await queryClient.invalidateQueries({ queryKey: tokensQueryKey });
			setRawToken(json.data);
		} catch {
			setError("Something went wrong. Try again in a moment.");
		}
	}

	if (rawToken) {
		return (
			<Stack>
				<p tabIndex={-1} ref={focusOnMount}>
					Copy this token now. You won't be able to see it again.
				</p>
				<CopyBox value={rawToken} label="API token" />
				<ButtonBiggie text="Done" type="button" onClick={onClose} />
			</Stack>
		);
	}

	return (
		<Form onSubmit={handleSubmit}>
			<input
				type="email"
				autoComplete="username"
				value={email}
				readOnly
				hidden
			/>
			<Form.Input
				autoFocus
				autoComplete="off"
				description="A label to help you recognise this token later."
				label="Description"
				maxLength={255}
				pattern="[^\p{Cc}]{1,255}"
				name="description"
				onChange={setDescription}
				placeholder="Firefox browser extension"
				required
				type="text"
				value={description}
			/>
			<Form.Input
				enterKeyHint="done"
				autoComplete="current-password"
				description="Enter your current password to create this token."
				label="Current password"
				maxLength={128}
				minLength={12}
				name="password"
				onChange={setPassword}
				required
				type="password"
				value={password}
			/>
			<Form.Submit text="Create token" textLoading="Creating..." />
		</Form>
	);
}

export default FormToken;
