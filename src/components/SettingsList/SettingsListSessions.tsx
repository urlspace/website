import {
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { ButtonBiggie, ButtonAction, Dialog, Stack } from "#/components";
import { sessionsQueryKey, sessionsQueryOptions } from "#/queries/sessions.ts";
import { formatDate } from "#/utils/formatDate.ts";

import styles from "./SettingsList.module.css";

function SettingsListSessions() {
	const queryClient = useQueryClient();
	const router = useRouter();
	const { data: sessions } = useSuspenseQuery(sessionsQueryOptions);

	const [revokeCurrentSessionId, setRevokeCurrentSessionId] = useState<
		string | null
	>(null);
	const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	async function handleSelfLogoutSuccess() {
		queryClient.clear();
		await router.invalidate();
		await router.navigate({ to: "/auth/signin" });
	}

	const deleteSession = useMutation({
		mutationFn: async ({ id }: { id: string; isCurrent: boolean }) => {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/sessions/${id}`,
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

			if (!res.ok) throw new Error(`delete session failed: ${res.status}`);
		},
		onSuccess: (_data, variables) => {
			if (variables.isCurrent) {
				setRevokeCurrentSessionId(null);
				void handleSelfLogoutSuccess();
			} else {
				return queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
			}
		},
		onError: (_error, variables) => {
			if (variables.isCurrent) {
				setRevokeCurrentSessionId(null);
				setErrorMessage("Signing out failed. Try again in a moment.");
			} else {
				setErrorMessage(
					"That device couldn't be signed out. Try again in a moment.",
				);
			}
		},
	});

	const deleteAllSessions = useMutation({
		mutationFn: async () => {
			const res = await fetch(`${import.meta.env.VITE_API_URL}/sessions`, {
				method: "DELETE",
				credentials: "include",
			});
			// Reload so the route guard can clear the invalid session and cached data.
			if (
				res.status === 401 &&
				((await res.clone().json()) as { data: string }).data === "unauthorized"
			) {
				window.location.reload();
				throw new Error("Session expired.");
			}

			if (!res.ok) throw new Error(`delete all sessions failed: ${res.status}`);
		},
		onSuccess: () => {
			setIsDeleteAllOpen(false);
			void handleSelfLogoutSuccess();
		},
		onError: () => {
			setIsDeleteAllOpen(false);
			setErrorMessage(
				"Signing out of all devices failed. Try again in a moment.",
			);
		},
	});

	const isDeleting = deleteSession.isPending || deleteAllSessions.isPending;

	return (
		<>
			{errorMessage ? (
				<p role="alert" className={styles.error}>
					{errorMessage}
				</p>
			) : null}

			{/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- preserve semantics when CSS removes list markers */}
			<ul className={styles.list} role="list">
				{sessions.length === 0 ? (
					<li className={styles.item}>
						<span className={styles.value}>No signed-in devices.</span>
					</li>
				) : null}
				{sessions.map((session) => (
					<li key={session.id} className={styles.item}>
						<div className={styles.row}>
							<span className={styles.value}>
								{session.description}
								{session.current ? ", current device" : ""}
							</span>
							<span className={styles.action}>
								<ButtonAction
									disabled={isDeleting}
									ariaLabel={`Sign out: ${session.description}${session.current ? ", this device" : ""}`}
									onClick={() => {
										setErrorMessage(null);
										if (session.current) {
											setRevokeCurrentSessionId(session.id);
										} else {
											deleteSession.mutate({
												id: session.id,
												isCurrent: false,
											});
										}
									}}
									text={
										deleteSession.isPending &&
										deleteSession.variables?.id === session.id
											? "Signing out..."
											: "Sign out"
									}
									destructive
								/>
							</span>
						</div>
						<dl className={styles.details}>
							<div className={styles.detail}>
								<dt className={styles.prop}>Signed in</dt>
								<dd className={styles.propvalue}>
									<time dateTime={session.createdAt}>
										{formatDate(session.createdAt)}
									</time>
								</dd>
							</div>
						</dl>
					</li>
				))}
			</ul>

			<ButtonBiggie
				ariaDisabled={isDeleting}
				onClick={() => {
					setErrorMessage(null);
					setIsDeleteAllOpen(true);
				}}
				text="Sign out of all devices"
			/>

			<Dialog
				open={revokeCurrentSessionId !== null}
				onClose={() => setRevokeCurrentSessionId(null)}
				title="Sign out of this device?"
			>
				<Stack>
					<p>This will sign you out of this device immediately.</p>
					<ButtonBiggie
						ariaDisabled={isDeleting}
						text={deleteSession.isPending ? "Signing out..." : "Sign out"}
						onClick={() => {
							if (revokeCurrentSessionId) {
								deleteSession.mutate({
									id: revokeCurrentSessionId,
									isCurrent: true,
								});
							}
						}}
					/>
				</Stack>
			</Dialog>

			<Dialog
				open={isDeleteAllOpen}
				onClose={() => setIsDeleteAllOpen(false)}
				title="Sign out of all devices?"
			>
				<Stack>
					<p>This will sign you out of every device, including this one.</p>
					<ButtonBiggie
						ariaDisabled={isDeleting}
						text={
							deleteAllSessions.isPending
								? "Signing out..."
								: "Sign out of all devices"
						}
						onClick={() => deleteAllSessions.mutate()}
					/>
				</Stack>
			</Dialog>
		</>
	);
}

export default SettingsListSessions;
