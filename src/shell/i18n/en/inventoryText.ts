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

// Inventory-row wording in English: a held item's label (inv_name()'s
// numbers in brackets — "[5 charges]", "[+1]", "[protection 4]") and its
// verb menu (inventory/inventoryOverlay.tsx), and the sale list on a win.

/** The inventory overlay's title line, with the fill level appended (e.g. "Pack (Esc to close) 3/26"). */
export const formatInventoryTitle = (heldCount: number): string =>
	`${INVENTORY_TITLE} ${heldCount}/${INVENTORY_CAPACITY}`;

/** A weapon/armor bonus with its sign spelled out ("+2", "+0", "-1") — a cursed item's bonus can be negative. */
export const formatSignedBonus = (bonus: number): string =>
	bonus < 0 ? `${bonus}` : `+${bonus}`;

const formatWeaponBonus = (item: {
	readonly hitBonus: number;
	readonly damageBonus: number;
}): string =>
	`hit ${formatSignedBonus(item.hitBonus)}, damage ${formatSignedBonus(item.damageBonus)}`;

/** An item's name as its row shows it: a stack counted ("12 arrows"), anything else bare. */
const formatHeldItemName = (
	item: HeldItem,
	identifiedItemKinds: readonly ItemKind[],
	appearances: ItemAppearances | undefined,
	itemNicknames: readonly ItemNickname[],
): string => {
	if (item.kind === "weapon") {
		const name = EQUIPMENT_NAMES[item.weaponKind];
		return item.quantity > 1 ? `${item.quantity} ${name}s` : name;
	}
	return item.kind === "armor"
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
};

/**
 * The inventory row label for a held item: its name, plus — once its
 * numbers are known, or once equipped (when curse and bonus are revealed,
 * see HeldItem's doc comment) — those numbers in brackets, and an
 * EQUIPPED_GLYPH prefix while equipped.
 */
export const formatHeldItemLabel = (
	item: HeldItem,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
	knownItemIds: readonly number[] = [],
	itemNicknames: readonly ItemNickname[] = [],
): string => {
	const name = formatHeldItemName(
		item,
		identifiedItemKinds,
		appearances,
		itemNicknames,
	);
	/* a ring's bonus or a wand's charges, once identified (ISKNOW) */
	const known = !knownItemIds.includes(item.itemId)
		? undefined
		: "charges" in item
			? `${item.charges} charges`
			: "bonus" in item
				? formatSignedBonus(item.bonus)
				: item.kind === "weapon"
					? formatWeaponBonus(item)
					: item.kind === "armor"
						? `protection ${UNARMORED_ARMOR_CLASS - calculateArmorClass(item)}`
						: undefined;
	if (!("equipped" in item) || !item.equipped) {
		return known === undefined ? name : `${name} [${known}]`;
	}
	const bonus =
		item.kind === "weapon"
			? formatWeaponBonus(item)
			: item.kind === "armor"
				? `protection ${UNARMORED_ARMOR_CLASS - calculateArmorClass(item)}`
				: known;
	const tags = [bonus, item.cursed ? "cursed" : undefined].filter(
		(tag): tag is string => tag !== undefined,
	);
	const suffix = tags.length > 0 ? ` [${tags.join(", ")}]` : "";
	return `${EQUIPPED_GLYPH} ${name}${suffix}`;
};

/** One row of the verb menu shown after choosing an item: "use" is wear/take off for equipment, use for the rest. */
export const formatItemVerbLabel = (verb: ItemVerb, item: HeldItem): string => {
	switch (verb) {
		case "use":
			return !("equipped" in item)
				? "Use"
				: item.equipped
					? "Take off"
					: "Equip";
		case "throw":
			return "Throw";
		case "drop":
			return "Drop";
		case "name":
			return "Name";
		case "register-throw-shortcut":
			return "Set on t";
		case "clear-throw-shortcut":
			return "Clear from t";
	}
};

/** After the row of the weapon registered for the `t` key's throw shortcut (items/throwShortcut.ts). */
export const THROW_SHORTCUT_SUFFIX = " (t to throw)";

/** An unidentified kind's look with the player's nickname for it (original Rogue's "called"), or the look alone. */
export const formatNicknamedName = (
	name: string,
	nickname: string | undefined,
): string => (nickname === undefined ? name : `${name} called ${nickname}`);
