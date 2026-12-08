import { UNARMORED_ARMOR_CLASS } from "../../game/balance.ts";
import type { DamageDice } from "../../game/combat/damage.ts";
import { ITEM_GLYPHS } from "../../game/emoji/glyphs.ts";
import {
	ARMOR_KIND_VALUES,
	type ArmorKind,
	WEAPON_KIND_VALUES,
} from "../../game/events.ts";
import {
	ARMOR_STATS,
	WEAPON_STATS,
} from "../../game/items/equipment/equipmentKinds.ts";
import { ARMOR_WORTH } from "../../game/items/itemWorth.ts";
import type { Wording } from "../i18n/wording.ts";
import { type CatalogText, formatSectionHead } from "./catalogText.ts";

// The catalog's weapon and armor sections (catalog.ts assembles the whole
// page) — split out once catalog.ts reached the 200-line structure limit.
// The words come from one language's CatalogText.

const formatDice = (dice: DamageDice): string => `${dice.count}d${dice.sides}`;

/** The share of the kinds' combined spawn weight, as a percentage. */
const formatSpawnShare = (weight: number, totalWeight: number): string =>
	`${Math.round((weight * 100) / totalWeight)}%`;

/**
 * Original Rogue's armor table gives some kinds the same AC (ring mail and
 * studded leather, splint and banded mail), differing only in what they
 * sell for at a win (score.ts). The later-listed one of such a pair says so.
 */
const formatArmorNote = (
	kind: ArmorKind,
	wording: Wording,
	text: CatalogText,
): string => {
	const index = ARMOR_KIND_VALUES.indexOf(kind);
	const twin = ARMOR_KIND_VALUES.slice(0, index).find(
		(earlier) =>
			ARMOR_STATS[earlier].armorClass === ARMOR_STATS[kind].armorClass,
	);
	return twin === undefined
		? ""
		: text.armor.formatTwinNote(
				wording.gameNames.EQUIPMENT_NAMES[twin],
				ARMOR_WORTH[kind] - ARMOR_WORTH[twin],
			);
};

export const buildEquipmentSection = (
	wording: Wording,
	text: CatalogText,
): string => {
	const names = wording.gameNames.EQUIPMENT_NAMES;
	const weaponWeight = WEAPON_KIND_VALUES.reduce(
		(sum, kind) => sum + WEAPON_STATS[kind].spawnWeight,
		0,
	);
	const armorWeight = ARMOR_KIND_VALUES.reduce(
		(sum, kind) => sum + ARMOR_STATS[kind].spawnWeight,
		0,
	);
	const weaponRows = WEAPON_KIND_VALUES.map((kind) => {
		const { damageDice, hurlDice, launcher, stackMin, stackMax, spawnWeight } =
			WEAPON_STATS[kind];
		const hurl = text.weapons.formatHurl(
			formatDice(hurlDice),
			launcher === undefined ? undefined : names[launcher],
			formatDice(damageDice),
		);
		return `| ${ITEM_GLYPHS.weapon.glyph} | ${names[kind]} | ${formatDice(damageDice)} | ${hurl} | ${text.weapons.formatStack(stackMin, stackMax)} | ${formatSpawnShare(spawnWeight, weaponWeight)} |`;
	});
	const armorRows = ARMOR_KIND_VALUES.map((kind) => {
		const { armorClass, spawnWeight } = ARMOR_STATS[kind];
		return `| ${ITEM_GLYPHS.armor.glyph} | ${names[kind]} | ${UNARMORED_ARMOR_CLASS - armorClass} | ${armorClass} | ${formatSpawnShare(spawnWeight, armorWeight)} | ${formatArmorNote(kind, wording, text)} |`;
	});
	return [
		...formatSectionHead(text.weapons),
		...weaponRows,
		"",
		...formatSectionHead(text.armor),
		...armorRows,
	].join("\n");
};
