import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { meQueryOptions } from "#/queries/me.ts";

import Form, { type SubmitHelpers } from "../Form/Form.tsx";

function FormUsername({
	email,
	onClose,
	username,
	isUnlimited,
	isAdmin,
}: {
	email: string;
	onClose: () => void;
	username: string;
	isUnlimited: boolean;
	isAdmin: boolean;
}) {
	const queryClient = useQueryClient();
	const canPublish = isUnlimited || isAdmin;

	const [value, setValue] = useState(username);
	const [password, setPassword] = useState("");

	async function handleSubmit({ setError }: SubmitHelpers) {
		if (value === username) {
			onClose();
			return;
		}

		try {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/me/update-username`,
				{
					method: "POST",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ username: value, password }),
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
					case 401:
						// Incorrect passwords keep the session; "unauthorized" reloads above.
						setError("Incorrect password.");
						break;
					case 409:
						setError("This username is already taken.");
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
			<input
				type="email"
				autoComplete="username"
				value={email}
				readOnly
				hidden
			/>
			<p>
				Your username is part of the address of your public profile and public
				collections. Public collections are an Unlimited feature, so on the Free
				plan your username isn't shown anywhere.
			</p>
			<Form.Input
				autoFocus
				autoCapitalize="none"
				autoComplete="nickname"
				autoCorrect="off"
				description="Use 3 to 32 lowercase letters or numbers. You can also use hyphens and underscores, but not at the beginning or end."
				label="Username"
				maxLength={32}
				minLength={3}
				name="username"
				onChange={(value) => setValue(value.toLowerCase())}
				pattern="[a-z0-9]([a-z0-9_\-]*[a-z0-9])?"
				placeholder="rocky"
				required
				spellCheck={false}
				type="text"
				value={value}
			/>
			<Form.Input
				enterKeyHint="done"
				autoComplete="current-password"
				label="Current password"
				maxLength={128}
				minLength={12}
				name="password"
				onChange={setPassword}
				required
				type="password"
				value={password}
			/>
			{canPublish && value.trim() !== username ? (
				<Form.Warning>
					Sir Tim Berners-Lee, the man who invented the World Wide Web,
					published{" "}
					<a
						href="https://www.w3.org/Provider/Style/URI"
						target="_blank"
						rel="noreferrer"
					>
						"Cool URIs don't change"
						<span className="visually-hidden"> (opens in a new tab)</span>
					</a>{" "}
					in 1998. Changing your username changes the address of your public
					profile and every public collection, so links already shared will stop
					working. Think twice before changing it.
				</Form.Warning>
			) : null}
			<Form.Submit text="Save changes" textLoading="Saving..." />
		</Form>
	);
}

export default FormUsername;
