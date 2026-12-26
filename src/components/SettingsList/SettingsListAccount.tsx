import {
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { useState } from "react";

import { meQueryOptions, type User } from "#/queries/me.ts";
import {
	type SubscriptionRow,
	subscriptionsQueryOptions,
} from "#/queries/subscriptions.ts";
import { formatDate } from "#/utils/formatDate.ts";

import {
	ButtonAction,
	Dialog,
	FormDisplayName,
	FormEmail,
	FormPassword,
	FormUsername,
} from "..";

import styles from "./SettingsList.module.css";

function getAccountType(
	isAdmin: boolean,
	isUnlimited: boolean,
	activeSubscription: SubscriptionRow | undefined,
) {
	if (isAdmin) {
		return "Admin";
	}
	if (!isUnlimited) {
		return "Free";
	}
	if (!activeSubscription) {
		return "Unlimited";
	}
	if (activeSubscription.status === "past_due") {
		return "Unlimited (payment failed)";
	}
	if (activeSubscription.cancelAtPeriodEnd) {
		return `Unlimited, valid until ${formatDate(activeSubscription.currentPeriodEnd)}`;
	}
	return `Unlimited, renews on ${formatDate(activeSubscription.currentPeriodEnd)}`;
}

function SettingsListAccount({
	user,
	isPaymentProcessing,
}: {
	user: User;
	isPaymentProcessing: boolean;
}) {
	const queryClient = useQueryClient();
	const { data: subscriptions } = useSuspenseQuery(subscriptionsQueryOptions);
	const [isChangeUsernameOpen, setIsChangeUsernameOpen] = useState(false);
	const [isChangeDisplayNameOpen, setIsChangeDisplayNameOpen] = useState(false);
	const [isChangeEmailOpen, setIsChangeEmailOpen] = useState(false);
	const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
	const [formKey, setFormKey] = useState(0);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const activeSubscription = subscriptions.find(
		(subscription) => subscription.isActive,
	);

	const createCheckout = useMutation({
		mutationFn: async () => {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/subscriptions/checkout`,
				{
					method: "POST",
					credentials: "include",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ returnTo: "settings" }),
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

			if (res.status === 409) {
				return null;
			}

			if (!res.ok) throw new Error(`create checkout failed: ${res.status}`);

			const json = (await res.json()) as { data: { url: string } };
			return json.data.url;
		},
		onSuccess: (url) => {
			if (url === null) {
				return queryClient.invalidateQueries({
					queryKey: meQueryOptions.queryKey,
				});
			}
			window.location.assign(url);
		},
		onError: () => {
			setErrorMessage(
				"The upgrade couldn't be started. Try again in a moment.",
			);
		},
	});

	const createPortal = useMutation({
		mutationFn: async () => {
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/subscriptions/portal`,
				{
					method: "POST",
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

			if (!res.ok) throw new Error(`create portal failed: ${res.status}`);

			const json = (await res.json()) as { data: { url: string } };
			return json.data.url;
		},
		onSuccess: (url) => {
			window.location.assign(url);
		},
		onError: () => {
			setErrorMessage(
				"Subscription management couldn't be opened. Try again in a moment.",
			);
		},
	});

	return (
		<>
			{errorMessage ? (
				<p role="alert" className={styles.error}>
					{errorMessage}
				</p>
			) : null}

			<dl className={styles.list}>
				<div className={styles.item}>
					<dt className={styles.term}>Display name</dt>
					<dd className={styles.row}>
						<span className={styles.value}>{user.displayName}</span>
						<span className={styles.action}>
							<ButtonAction
								onClick={() => {
									setFormKey((key) => key + 1);
									setIsChangeDisplayNameOpen(true);
								}}
								text="Change display name"
							/>
						</span>
					</dd>
				</div>

				<div className={styles.item}>
					<dt className={styles.term}>Username</dt>
					<dd className={styles.row}>
						<span className={styles.value}>{user.username}</span>
						<span className={styles.action}>
							<ButtonAction
								onClick={() => {
									setFormKey((key) => key + 1);
									setIsChangeUsernameOpen(true);
								}}
								text="Change username"
							/>
						</span>
					</dd>
				</div>

				<div className={styles.item}>
					<dt className={styles.term}>Email</dt>
					<dd className={styles.row}>
						<span className={styles.value}>{user.email}</span>
						<span className={styles.action}>
							<ButtonAction
								onClick={() => {
									setFormKey((key) => key + 1);
									setIsChangeEmailOpen(true);
								}}
								text="Change email"
							/>
						</span>
					</dd>
				</div>

				<div className={styles.item}>
					<dt className={styles.term}>Password</dt>
					<dd className={styles.row}>
						<span className={styles.value}>
							<span aria-hidden="true">•••••••••••••••</span>
							<span className="visually-hidden">Password is set</span>
						</span>
						<span className={styles.action}>
							<ButtonAction
								onClick={() => {
									setFormKey((key) => key + 1);
									setIsChangePasswordOpen(true);
								}}
								text="Change password"
							/>
						</span>
					</dd>
				</div>

				<div className={styles.item}>
					<dt className={styles.term}>Account type</dt>
					<dd className={styles.row}>
						<span className={styles.value}>
							{isPaymentProcessing
								? "Processing payment..."
								: getAccountType(
										user.isAdmin,
										user.isUnlimited,
										activeSubscription,
									)}
						</span>
						{user.isAdmin || isPaymentProcessing ? null : user.isUnlimited ? (
							activeSubscription ? (
								<span className={styles.action}>
									<ButtonAction
										ariaLabel="Manage subscription"
										disabled={createPortal.isPending || createPortal.isSuccess}
										onClick={() => {
											setErrorMessage(null);
											createPortal.mutate();
										}}
										text={
											createPortal.isPending || createPortal.isSuccess
												? "Redirecting..."
												: "Manage"
										}
									/>
								</span>
							) : null
						) : (
							<span className={styles.action}>
								<ButtonAction
									disabled={
										createCheckout.isPending || createCheckout.isSuccess
									}
									onClick={() => {
										setErrorMessage(null);
										createCheckout.mutate();
									}}
									text={
										createCheckout.isPending || createCheckout.isSuccess
											? "Redirecting..."
											: "Upgrade account"
									}
								/>
							</span>
						)}
					</dd>
				</div>

				{!user.isUnlimited &&
				!isPaymentProcessing &&
				!user.isAdmin &&
				user.stats.linksLimit !== null ? (
					<div className={styles.item}>
						<dt className={styles.term}>Links limit</dt>
						<dd className={styles.row}>
							<span className={styles.value}>
								{`${user.stats.linksCount}/${user.stats.linksLimit}`}
							</span>
						</dd>
					</div>
				) : null}

				{!user.isUnlimited &&
				!isPaymentProcessing &&
				!user.isAdmin &&
				user.stats.collectionsLimit !== null ? (
					<div className={styles.item}>
						<dt className={styles.term}>Collections limit</dt>
						<dd className={styles.row}>
							<span className={styles.value}>
								{`${user.stats.collectionsCount}/${user.stats.collectionsLimit}`}
							</span>
						</dd>
					</div>
				) : null}

				{!user.isUnlimited &&
				!isPaymentProcessing &&
				!user.isAdmin &&
				user.stats.tagsLimit !== null ? (
					<div className={styles.item}>
						<dt className={styles.term}>Tags limit</dt>
						<dd className={styles.row}>
							<span className={styles.value}>
								{`${user.stats.tagsCount}/${user.stats.tagsLimit}`}
							</span>
						</dd>
					</div>
				) : null}
			</dl>

			<Dialog
				open={isChangeUsernameOpen}
				onClose={() => setIsChangeUsernameOpen(false)}
				title="Change username"
			>
				<FormUsername
					key={formKey}
					email={user.email}
					username={user.username}
					isUnlimited={user.isUnlimited}
					isAdmin={user.isAdmin}
					onClose={() => setIsChangeUsernameOpen(false)}
				/>
			</Dialog>

			<Dialog
				open={isChangeDisplayNameOpen}
				onClose={() => setIsChangeDisplayNameOpen(false)}
				title="Change display name"
			>
				<FormDisplayName
					key={formKey}
					displayName={user.displayName}
					onClose={() => setIsChangeDisplayNameOpen(false)}
				/>
			</Dialog>

			<Dialog
				open={isChangeEmailOpen}
				onClose={() => setIsChangeEmailOpen(false)}
				title="Change email"
			>
				<FormEmail
					key={formKey}
					currentEmail={user.email}
					onClose={() => setIsChangeEmailOpen(false)}
				/>
			</Dialog>

			<Dialog
				open={isChangePasswordOpen}
				onClose={() => setIsChangePasswordOpen(false)}
				title="Change password"
			>
				<FormPassword
					key={formKey}
					email={user.email}
					username={user.username}
					onClose={() => setIsChangePasswordOpen(false)}
				/>
			</Dialog>
		</>
	);
}

export default SettingsListAccount;
