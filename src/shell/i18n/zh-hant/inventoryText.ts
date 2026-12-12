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

// Inventory-row wording in Traditional Chinese: a held item's label and its
// verb menu (inventory/inventoryOverlay.tsx), and the sale list on a win.

/** The inventory overlay's title line, with the fill level appended. */
export const formatInventoryTitle = (heldCount: number): string =>
	`${INVENTORY_TITLE} ${heldCount}/${INVENTORY_CAPACITY}`;

/** A weapon/armor bonus with its sign spelled out ("+2", "+0", "-1"). */
export const formatSignedBonus = (bonus: number): string =>
	bonus < 0 ? `${bonus}` : `+${bonus}`;

const formatWeaponBonus = (item: {
	readonly hitBonus: number;
	readonly damageBonus: number;
}): string =>
	`命中${formatSignedBonus(item.hitBonus)}，傷害${formatSignedBonus(item.damageBonus)}`;

const formatArmorBonus = (item: Parameters<typeof calculateArmorClass>[0]) =>
	`防禦${UNARMORED_ARMOR_CLASS - calculateArmorClass(item)}`;

/**
 * The inventory row label for a held item: its name, plus its numbers in
 * （） once known or equipped (when curse and bonus are revealed), and an
 * EQUIPPED_GLYPH prefix while equipped.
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
		? undefined
		: "charges" in item
			? `剩餘${item.charges}次`
			: "bonus" in item
				? formatSignedBonus(item.bonus)
				: item.kind === "weapon"
					? formatWeaponBonus(item)
					: item.kind === "armor"
						? formatArmorBonus(item)
						: undefined;
	if (!("equipped" in item) || !item.equipped) {
		return known === undefined ? name : `${name}（${known}）`;
	}
	const bonus =
		item.kind === "weapon"
			? formatWeaponBonus(item)
			: item.kind === "armor"
				? formatArmorBonus(item)
				: known;
	const tags = [bonus, item.cursed ? "詛咒" : undefined].filter(
		(tag): tag is string => tag !== undefined,
	);
	const suffix = tags.length > 0 ? `（${tags.join("，")}）` : "";
	return `${EQUIPPED_GLYPH} ${name}${suffix}`;
};

/** One row of the verb menu shown after choosing an item: "use" is equip/take off for equipment. */
export const formatItemVerbLabel = (verb: ItemVerb, item: HeldItem): string => {
	switch (verb) {
		case "use":
			return !("equipped" in item) ? "使用" : item.equipped ? "卸下" : "裝備";
		case "throw":
			return "投擲";
		case "drop":
			return "丟棄";
		case "name":
			return "命名";
		case "register-throw-shortcut":
			return "設為t鍵投擲";
		case "clear-throw-shortcut":
			return "取消t鍵投擲";
	}
};

/** After the row of the weapon registered for the `t` key's throw shortcut (items/throwShortcut.ts). */
export const THROW_SHORTCUT_SUFFIX = "（t鍵投擲）";

/** An unidentified kind's look with the player's nickname for it (original Rogue's "called"), or the look alone. */
export const formatNicknamedName = (
	name: string,
	nickname: string | undefined,
): string => (nickname === undefined ? name : `${name}「${nickname}」`);
