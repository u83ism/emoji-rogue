import {
	INVENTORY_CAPACITY,
	UNARMORED_ARMOR_CLASS,
} from "../../../game/balance.ts";
import { EQUIPPED_GLYPH } from "../../../game/emoji/glyphs.ts";
import type { ItemKind } from "../../../game/events.ts";
import type { ItemVerb } from "../../../game/inventoryKeymap.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import { calculateArmorClass } from "../../../game/items/equipment/equipmentStats.ts";
import {
	findShownNickname,
	type ItemNickname,
} from "../../../game/items/nicknames.ts";
import type { HeldItem } from "../../../game/state.ts";
import { EQUIPMENT_NAMES, formatItemDisplayName } from "./gameNames.ts";
import { INVENTORY_TITLE } from "./systemMessages.ts";

// Inventory-row display wording: a held item's label and its verb menu
// (inventory/inventoryOverlay.tsx), and the sale list on a win. Moved here
// from inventory/inventoryLabels.ts when the words were gathered under
// i18n/ (2026-12-09) — how an item is named differs between languages in
// word order too, so the whole label is per language, not just its words.

/** The inventory overlay's title line, with the fill level appended (e.g. "持ち物(Escで閉じる) 3/26"). */
export const formatInventoryTitle = (heldCount: number): string =>
	`${INVENTORY_TITLE} ${heldCount}/${INVENTORY_CAPACITY}`;

/** A weapon/armor bonus with its sign spelled out ("+2", "+0", "-1") — a cursed item's bonus can be negative. */
export const formatSignedBonus = (bonus: number): string =>
	bonus < 0 ? `${bonus}` : `+${bonus}`;

/**
 * The inventory row label for a held item: its display name (a weapon or
 * armor by which one it is), plus — only once equipped, since that is the
 * moment curse and bonus are revealed (see HeldItem's doc comment) — an
 * EQUIPPED_GLYPH prefix and a parenthetical of its own bonus and curse
 * status.
 */
export const formatHeldItemLabel = (
	item: HeldItem,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
	knownItemIds: readonly number[] = [],
	itemNicknames: readonly ItemNickname[] = [],
): string => {
	const name =
		item.kind === "weapon"
			? `${EQUIPMENT_NAMES[item.weaponKind]}${item.quantity > 1 ? `×${item.quantity}` : ""}`
			: item.kind === "armor"
				? EQUIPMENT_NAMES[item.armorKind]
				: formatNicknamedName(
						formatItemDisplayName(
							item.kind,
							identifiedItemKinds,
							undefined,
							appearances,
						),
						findShownNickname(item.kind, identifiedItemKinds, itemNicknames),
					);
	/* a ring's bonus or a wand's charges, once identified (ISKNOW) */
	const known = !knownItemIds.includes(item.itemId)
		? ""
		: "charges" in item
			? `(残り${item.charges}回)`
			: "bonus" in item
				? `(${formatSignedBonus(item.bonus)})`
				: item.kind === "weapon"
					? `(命中${formatSignedBonus(item.hitBonus)}・ダメージ${formatSignedBonus(item.damageBonus)})`
					: item.kind === "armor"
						? `(防御${UNARMORED_ARMOR_CLASS - calculateArmorClass(item)})`
						: "";
	if (!("equipped" in item) || !item.equipped) {
		return `${name}${known}`;
	}
	const bonus =
		item.kind === "weapon"
			? `命中${formatSignedBonus(item.hitBonus)}・ダメージ${formatSignedBonus(item.damageBonus)}`
			: item.kind === "armor"
				? `防御${UNARMORED_ARMOR_CLASS - calculateArmorClass(item)}`
				: undefined;
	const tags = [
		bonus ?? (known === "" ? undefined : known.slice(1, -1)),
		item.cursed ? "呪い" : undefined,
	].filter((tag): tag is string => tag !== undefined);
	const suffix = tags.length > 0 ? `(${tags.join("・")})` : "";
	return `${EQUIPPED_GLYPH} ${name}${suffix}`;
};

/**
 * One row of the verb menu shown after choosing an item: "use" reads as
 * 装備する/はずす for a weapon/armor/ring (matching what it actually does —
 * toggle equip, see items/equipment/equipment.ts and items/rings/rings.ts)
 * and つかう for everything else.
 */
export const formatItemVerbLabel = (verb: ItemVerb, item: HeldItem): string => {
	switch (verb) {
		case "use":
			return !("equipped" in item)
				? "つかう"
				: item.equipped
					? "はずす"
					: "装備する";
		case "throw":
			return "なげる";
		case "drop":
			return "すてる";
		case "name":
			return "なまえをつける";
		case "register-throw-shortcut":
			return "tに登録する";
		case "clear-throw-shortcut":
			return "tの登録を外す";
	}
};

/** After the row of the weapon registered for the `t` key's throw shortcut (items/throwShortcut.ts). */
export const THROW_SHORTCUT_SUFFIX = "(tで投げる)";

/** An unidentified kind's look with the player's nickname for it (original Rogue's "called"), or the look alone. */
export const formatNicknamedName = (
	name: string,
	nickname: string | undefined,
): string => (nickname === undefined ? name : `${name}「${nickname}」`);
