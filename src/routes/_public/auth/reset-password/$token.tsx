import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";

import { Form, Heading, Stack, type SubmitHelpers } from "#/components";

const focusOnMount = (el: HTMLElement | null) => el?.focus();

export const Route = createFileRoute("/_public/auth/reset-password/$token")({
	beforeLoad: ({ context }) => {
		if (context.hasSession)
			throw redirect({
				to: "/dashboard",
			});
	},
	component: ResetPasswordConfirm,
	head: () => ({
		meta: [
			{
				title: "Reset password | url.space",
			},
		],
	}),
});

function ResetPasswordConfirm() {
	const [done, setDone] = useState(false);
	const [password, setPassword] = useState("");
	const [passwordConfirm, setPasswordConfirm] = useState("");
	const { token } = Route.useParams();

	async function handleSubmit({ setError }: SubmitHelpers) {
		if (password !== passwordConfirm) {
			setError("Passwords do not match.");
			return;
		}

		try {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/auth/reset-password-confirm`,
				{
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						token,
						password,
					}),
				},
			);

			if (!res.ok) {
				switch (res.status) {
					case 400:
						setError(
							"That password doesn't meet the requirements. Use a minimum of 12 characters, and don't include parts of your email address or username.",
						);
						break;
					case 401:
					case 404:
						setError(
							<>
								This reset link is invalid or has expired. Please{" "}
								<Link to="/auth/reset-password">request a new one</Link>.
							</>,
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

			setDone(true);
		} catch {
			setError("Something went wrong. Try again in a moment.");
		}
	}

	return (
		<Stack gap={2}>
			<Heading level={1} text="Reset password" />
			{done ? (
				<p tabIndex={-1} ref={focusOnMount}>
					Your password has been reset and you've been signed out of all other
					devices. You can now <Link to="/auth/signin">sign in</Link> with your
					new password.
				</p>
			) : (
				<Form onSubmit={handleSubmit}>
					<Form.Input
						autoComplete="new-password"
						description="Use a strong password that is a minimum of 12 characters long. Don't include parts of your email address or username in your password."
						label="New password"
						maxLength={128}
						minLength={12}
						name="password"
						onChange={setPassword}
						required
						type="password"
						value={password}
					/>
					<Form.Input
						autoComplete="new-password"
						enterKeyHint="done"
						label="Repeat new password"
						maxLength={128}
						minLength={12}
						name="passwordConfirm"
						onChange={setPasswordConfirm}
						required
						type="password"
						value={passwordConfirm}
					/>
					<Form.Submit text="Reset password" textLoading="Resetting..." />
				</Form>
			)}
		</Stack>
	);
}
