import {
	type BoltKind,
	type DeathCause,
	type EnemyKind,
	type EnemyName,
	type EquipmentVariant,
	IDENTIFIABLE_ITEM_KINDS,
	type ItemKind,
} from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import { formatUnidentifiedName } from "./appearanceNames.ts";

// The Traditional Chinese name dictionaries, translated by Claude from the
// Japanese (which follow original Rogue 5.4, with the monsters renamed to
// match their emoji: the yeti as a bear, the wraith as a leech).

export const ENEMY_NAMES: Readonly<Record<EnemyKind, string>> = {
	zombie: "殭屍",
	bat: "蝙蝠",
	thief: "盜賊",
	nymph: "寧芙",
	aquator: "水怪",
	orc: "獸人",
	dragon: "龍",
	yeti: "熊",
	snake: "蛇",
	vampire: "吸血鬼",
	scorpion: "蠍子",
	emu: "鴯鶓",
	kestrel: "紅隼",
	hobgoblin: "大地精",
	centaur: "半人馬",
	quagga: "斑驢",
	rhinoceros: "犀牛",
	jabberwock: "炸脖龍",
	griffin: "獅鷲",
	troll: "巨魔",
	"ice-monster": "冰怪",
	"venus-flytrap": "捕蠅草",
	medusa: "美杜莎",
	phantom: "幻影",
	wraith: "水蛭",
	xeroc: "擬物怪",
};

/** A monster as a log line names it — one the player cannot see is 「某物」 (set_mname()). */
export const formatEnemyName = (name: EnemyName): string =>
	name === "something" ? "某物" : ENEMY_NAMES[name];

export const ITEM_NAMES: Readonly<Record<ItemKind, string>> = {
	"heal-potion": "治療藥水",
	weapon: "武器",
	armor: "護甲",
	"food-ration": "口糧",
	fruit: "蘋果",
	"poison-potion": "毒藥水",
	"teleport-scroll": "傳送捲軸",
	"mapping-scroll": "地圖捲軸",
	"identify-potion-scroll": "鑑定藥水捲軸",
	"gain-strength-potion": "增力藥水",
	"regeneration-ring": "再生戒指",
	"sustenance-ring": "飽腹戒指",
	"enchant-weapon-scroll": "強化武器捲軸",
	"enchant-armor-scroll": "強化護甲捲軸",
	"confusion-potion": "混亂藥水",
	"slow-wand": "減速魔杖",
	"levitation-potion": "漂浮藥水",
	"protect-armor-scroll": "保護護甲捲軸",
	"blindness-potion": "失明藥水",
	"raise-level-potion": "升級藥水",
	"detect-monster-potion": "偵測怪物藥水",
	"remove-curse-scroll": "解咒捲軸",
	"teleport-wand": "傳送魔杖",
	"stealth-ring": "潛行戒指",
	"magic-missile-wand": "魔法飛彈魔杖",
	"polymorph-wand": "變形魔杖",
	"cancellation-wand": "消除魔杖",
	"invisibility-wand": "隱形魔杖",
	"drain-life-wand": "吸命魔杖",
	"lightning-wand": "閃電魔杖",
	"cold-wand": "寒冰魔杖",
	"fire-wand": "火焰魔杖",
	"light-wand": "光明魔杖",
	"nothing-wand": "無效魔杖",
	"teleport-to-wand": "牽引魔杖",
	"haste-monster-wand": "怪物加速魔杖",
	"confuse-monster-scroll": "混亂捲軸",
	"hallucination-potion": "幻覺藥水",
	"hold-monster-scroll": "定身捲軸",
	"sleep-scroll": "睡眠捲軸",
	"create-monster-scroll": "召喚捲軸",
	"aggravate-monsters-scroll": "警報捲軸",
	"scare-monster-scroll": "驅怪捲軸",
	"food-detection-scroll": "感知食物捲軸",
	"identify-armor-scroll": "鑑定護甲捲軸",
	"identify-weapon-scroll": "鑑定武器捲軸",
	"identify-ring-wand-scroll": "鑑定戒指與魔杖捲軸",
	"identify-scroll-scroll": "鑑定捲軸捲軸",
	"aggravate-monster-ring": "警報戒指",
	"protection-ring": "守護戒指",
	"add-strength-ring": "增力戒指",
	"sustain-strength-ring": "力量維持戒指",
	"adornment-ring": "裝飾戒指",
	"dexterity-ring": "靈巧戒指",
	"increase-damage-ring": "增傷戒指",
	"teleportation-ring": "傳送戒指",
	"maintain-armor-ring": "防鏽戒指",
	"restore-strength-potion": "力量恢復藥水",
	"extra-healing-potion": "強效治療藥水",
	"haste-self-potion": "加速藥水",
	"see-invisible-potion": "識破隱形藥水",
	"magic-detection-potion": "感知魔法藥水",
	"see-invisible-ring": "識破隱形戒指",
	"searching-ring": "搜尋戒指",
};

/** What each weapon and armor kind is called. */
export const EQUIPMENT_NAMES: Readonly<Record<EquipmentVariant, string>> = {
	mace: "釘錘",
	"long-sword": "長劍",
	"short-bow": "短弓",
	arrow: "箭",
	dart: "飛鏢",
	shuriken: "手裡劍",
	dagger: "匕首",
	"two-handed-sword": "雙手劍",
	spear: "長矛",
	"leather-armor": "皮甲",
	"ring-mail": "環甲",
	"studded-leather-armor": "鑲釘皮甲",
	"scale-mail": "鱗甲",
	"chain-mail": "鎖子甲",
	"splint-mail": "夾板甲",
	"banded-mail": "帶甲",
	"plate-mail": "板甲",
};

/** The three bolts as the log names them. */
export const BOLT_NAMES: Readonly<Record<BoltKind, string>> = {
	bolt: "閃電",
	flame: "火焰",
	ice: "寒冰",
};

/** How a death by something other than an enemy reads in the log. */
const NON_ENEMY_DEATH_MESSAGES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "飢餓難耐，倒下了……",
	trap: "死於陷阱……",
	hypothermia: "被凍住，凍死了……",
	bolt: "被自己彈回的魔杖光線擊倒了……",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_MESSAGES, by);

/** The log line for the player's death. */
export const formatDeathMessage = (by: DeathCause): string =>
	isNonEnemyDeathCause(by)
		? NON_ENEMY_DEATH_MESSAGES[by]
		: `被${ENEMY_NAMES[by]}打倒了……`;

/** The name to show for `kind`: the real name once identified, how it looks otherwise; a weapon or armor by `variant`. */
export const formatItemDisplayName = (
	kind: ItemKind,
	identifiedItemKinds: readonly ItemKind[],
	variant?: EquipmentVariant,
	appearances?: ItemAppearances,
): string => {
	if (variant !== undefined) {
		return EQUIPMENT_NAMES[variant];
	}
	return IDENTIFIABLE_ITEM_KINDS.includes(kind) &&
		!identifiedItemKinds.includes(kind)
		? formatUnidentifiedName(kind, appearances)
		: ITEM_NAMES[kind];
};
