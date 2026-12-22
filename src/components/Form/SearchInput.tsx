import { useEffect, useId, useRef, useState } from "react";

import {
	applySuggestion,
	getSuggestions,
	parseSearchQuery,
	type SearchItem,
} from "#/searchQuery.ts";

import Icon from "../Icon/Icon";

import styles from "./Form.module.css";

// OpaqueRange isn't in TypeScript's DOM types yet.
type OpaqueRangeInput = HTMLInputElement & {
	createValueRange?: (start: number, end: number) => AbstractRange;
};

// Vim-style completion keys (Ctrl+N/P/Y/E) are macOS only: Windows and Linux
// browsers reserve Ctrl+N and Ctrl+E before the page sees them.
const isMac =
	typeof navigator !== "undefined" && /Mac/.test(navigator.userAgent);

function SearchInput({
	collections,
	label,
	onEnter,
	onValueChange,
	placeholder,
	tags,
	value,
}: {
	collections: SearchItem[];
	label: string;
	onEnter: () => void;
	onValueChange: (v: string) => void;
	placeholder: string;
	tags: SearchItem[];
	value: string;
}) {
	const reactId = useId();
	const inputId = `search-${reactId}`;
	const listId = `${inputId}-list`;
	const inputRef = useRef<OpaqueRangeInput>(null);
	const popupRef = useRef<HTMLUListElement>(null);
	const [caret, setCaret] = useState(0);
	const [isDismissed, setIsDismissed] = useState(true);
	const [highlighted, setHighlighted] = useState(0);

	const suggestions = isDismissed
		? null
		: getSuggestions(value, caret, tags, collections);
	const isOpen = suggestions !== null;
	const activeIndex = suggestions
		? Math.min(highlighted, suggestions.items.length - 1)
		: 0;

	// Debounced so typing doesn't queue an announcement per keystroke.
	const count = suggestions?.items.length ?? 0;
	const [announcement, setAnnouncement] = useState("");
	useEffect(() => {
		const timeout = setTimeout(() => {
			setAnnouncement(
				count === 0
					? ""
					: `${count} ${count === 1 ? "suggestion" : "suggestions"} available.`,
			);
		}, 500);
		return () => clearTimeout(timeout);
	}, [count]);

	useEffect(() => {
		function handleGlobalKey(e: KeyboardEvent) {
			if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
			const target = e.target as HTMLElement | null;
			if (!target) return;
			if (
				target.tagName === "INPUT" ||
				target.tagName === "TEXTAREA" ||
				target.tagName === "SELECT" ||
				target.isContentEditable
			)
				return;
			e.preventDefault();
			inputRef.current?.focus({ preventScroll: true });
		}
		window.addEventListener("keydown", handleGlobalKey);
		return () => window.removeEventListener("keydown", handleGlobalKey);
	}, []);

	useEffect(() => {
		popupRef.current?.togglePopover(isOpen);
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return;
		popupRef.current?.children[activeIndex]?.scrollIntoView({
			block: "nearest",
		});
	}, [isOpen, activeIndex]);

	useEffect(() => {
		const input = inputRef.current;
		if (!input?.createValueRange || !("highlights" in CSS)) return;
		const createRange = input.createValueRange.bind(input);
		const ranges = parseSearchQuery(value, tags, collections).ranges.map(
			({ start, end }) => createRange(start, end),
		);
		CSS.highlights.set("search-filter", new Highlight(...ranges));
		return () => {
			CSS.highlights.delete("search-filter");
		};
	}, [value, tags, collections]);

	function commit(token: string) {
		const input = inputRef.current;
		if (!suggestions || !input) return;
		const next = applySuggestion(value, suggestions, token);
		input.value = next.value;
		input.setSelectionRange(next.caret, next.caret);
		setCaret(next.caret);
		setHighlighted(0);
		onValueChange(next.value);
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.nativeEvent.isComposing) return;
		if (!suggestions) {
			if (e.key === "Enter") {
				e.preventDefault();
				onEnter();
			}
			return;
		}
		const vimKey =
			isMac && e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey
				? e.key
				: null;
		if (
			e.key === "ArrowDown" ||
			e.key === "ArrowUp" ||
			vimKey === "n" ||
			vimKey === "p"
		) {
			e.preventDefault();
			const count = suggestions.items.length;
			const step = e.key === "ArrowDown" || vimKey === "n" ? 1 : -1;
			setHighlighted((activeIndex + step + count) % count);
		} else if (e.key === "Enter" || e.key === "Tab" || vimKey === "y") {
			e.preventDefault();
			commit(suggestions.items[activeIndex]);
		} else if (e.key === "Escape" || vimKey === "e") {
			e.preventDefault();
			setIsDismissed(true);
		}
	}

	function clearSearch(e: React.MouseEvent<HTMLButtonElement>) {
		onValueChange("");

		// So detail === 0 means the user reached the button with the keyboard.
		// Focus is on the button, and the button is about to disappear, so the
		// line sends focus to the input instead of letting it fall to <body>.
		// For a pointer press it does nothing. The onMouseDown preventDefault
		// has already left focus where it was.
		if (e.detail === 0) inputRef.current?.focus();
	}

	return (
		<search className={styles.field} style={{ marginInline: "-2px" }}>
			<label htmlFor={inputId} className="visually-hidden">
				{label}
			</label>
			<div className={styles.comboboxWrapper}>
				<div className={styles.comboboxInputGroup}>
					<div className={styles.searchIcon}>
						<Icon.Search />
					</div>
					<input
						aria-activedescendant={
							isOpen ? `${listId}-${activeIndex}` : undefined
						}
						aria-autocomplete="list"
						aria-controls={listId}
						aria-expanded={isOpen}
						aria-keyshortcuts="/"
						autoCapitalize="none"
						autoComplete="off"
						autoCorrect="off"
						className={styles.searchInput}
						enterKeyHint="search"
						id={inputId}
						onBlur={() => setIsDismissed(true)}
						onChange={(e) => {
							setCaret(e.currentTarget.selectionStart ?? 0);
							setIsDismissed(false);
							setHighlighted(0);
							onValueChange(e.currentTarget.value);
						}}
						onFocus={() => setIsDismissed(false)}
						onKeyDown={handleKeyDown}
						onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
						placeholder={placeholder}
						ref={inputRef}
						role="combobox"
						spellCheck={false}
						type="text"
						value={value}
					/>
					{value === "" ? (
						<span className={styles.searchHint} aria-hidden="true">
							Press <kbd>/</kbd> to search
						</span>
					) : (
						<button
							type="button"
							className={styles.searchClear}
							aria-label="Clear search"
							onClick={clearSearch}
							onMouseDown={(e) => e.preventDefault()}
						>
							<Icon.Close />
						</button>
					)}
				</div>

				<ul
					aria-label="Filter suggestions"
					className={styles.comboboxPopup}
					id={listId}
					popover="manual"
					ref={popupRef}
					role="listbox"
				>
					{suggestions?.items.map((token, index) => (
						<li
							aria-selected={index === activeIndex}
							className={styles.comboboxItem}
							data-highlighted={index === activeIndex ? "" : undefined}
							id={`${listId}-${index}`}
							key={token}
							onClick={() => commit(token)}
							onMouseDown={(e) => e.preventDefault()}
							role="option"
						>
							{token}
						</li>
					))}
				</ul>
				<output className="visually-hidden">{announcement}</output>
			</div>
		</search>
	);
}

export default SearchInput;
