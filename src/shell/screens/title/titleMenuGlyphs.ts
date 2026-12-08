import type { TitleMenuItem } from "./titleSteps.ts";

// Each title menu item's emoji, also heading the screen the item opens (the
// language screen's 🌐, the ranking's 🏆), so the two read as one.
// Emoji without a variation selector (U+FE0F), whose width terminals agree on.

export const TITLE_MENU_GLYPHS: Readonly<Record<TitleMenuItem, string>> = {
	new: "🚪",
	continue: "🔖",
	manual: "🎮",
	catalog: "📖",
	ranking: "🏆",
	replay: "📼",
	language: "🌐",
	license: "📄",
	exit: "👋",
};
