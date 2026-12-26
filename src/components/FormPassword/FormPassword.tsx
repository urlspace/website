import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import Form, { type SubmitHelpers } from "../Form/Form.tsx";

function FormPassword({
	email,
	username,
	onClose,
}: {
	email: string;
	username: string;
	onClose: () => void;
}) {
	const queryClient = useQueryClient();
	const router = useRouter();

	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [newPasswordConfirm, setNewPasswordConfirm] = useState("");

	async function handleSubmit({ setError }: SubmitHelpers) {
		if (newPassword !== newPasswordConfirm) {
			setError("Passwords do not match.");
			return;
		}

		const emailLocalPart = email.split("@")[0] ?? "";
		const lowerPassword = newPassword.toLowerCase();
		if (
			[username, emailLocalPart].some((value) => {
				const part = value.trim().toLowerCase();
				return part.length >= 4 && lowerPassword.includes(part);
			})
		) {
			setError("Password cannot contain your username or email.");
			return;
		}

		try {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/me/update-password`,
				{
					method: "POST",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ currentPassword, newPassword }),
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
						setError(
							"That password doesn't meet the requirements. Use a minimum of 12 characters, and don't include parts of your email address or username.",
						);
						break;
					case 401:
						// Incorrect passwords keep the session; "unauthorized" reloads above.
						setError("Incorrect current password.");
						break;
					case 429:
						setError("Too many attempts. Try again in a moment.");
						break;
					default:
						setError("Something went wrong. Try again in a moment.");
				}
				return;
			}

			onClose();
			queryClient.clear();
			await router.invalidate();
			await router.navigate({ to: "/auth/signin" });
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
				Changing your password will sign you out of all devices, including this
				one. You'll need to sign in again with your new password.
			</p>
			<Form.Input
				autoFocus
				autoComplete="current-password"
				description="Enter your current password to confirm this change."
				label="Current password"
				maxLength={128}
				minLength={12}
				name="currentPassword"
				onChange={setCurrentPassword}
				required
				type="password"
				value={currentPassword}
			/>
			<Form.Input
				autoComplete="new-password"
				description="Use a strong password that is a minimum of 12 characters long. Don't include parts of your email address or username in your password."
				label="New password"
				maxLength={128}
				minLength={12}
				name="newPassword"
				onChange={setNewPassword}
				required
				type="password"
				value={newPassword}
			/>
			<Form.Input
				autoComplete="new-password"
				enterKeyHint="done"
				label="Repeat new password"
				maxLength={128}
				minLength={12}
				name="newPasswordConfirm"
				onChange={setNewPasswordConfirm}
				required
				type="password"
				value={newPasswordConfirm}
			/>
			<Form.Submit text="Change password" textLoading="Changing..." />
		</Form>
	);
}

export default FormPassword;
