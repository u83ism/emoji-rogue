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

// The Simplified Chinese name dictionaries, translated by Claude from the
// Japanese (which follow original Rogue 5.4, with the monsters renamed to
// match their emoji: the yeti as a bear, the wraith as a leech).

export const ENEMY_NAMES: Readonly<Record<EnemyKind, string>> = {
	zombie: "僵尸",
	bat: "蝙蝠",
	thief: "盗贼",
	nymph: "宁芙",
	aquator: "水怪",
	orc: "兽人",
	dragon: "龙",
	yeti: "熊",
	snake: "蛇",
	vampire: "吸血鬼",
	scorpion: "蝎子",
	emu: "鸸鹋",
	kestrel: "红隼",
	hobgoblin: "大地精",
	centaur: "半人马",
	quagga: "斑驴",
	rhinoceros: "犀牛",
	jabberwock: "炸脖龙",
	griffin: "狮鹫",
	troll: "巨魔",
	"ice-monster": "冰怪",
	"venus-flytrap": "捕蝇草",
	medusa: "美杜莎",
	phantom: "幻影",
	wraith: "水蛭",
	xeroc: "拟物怪",
};

/** A monster as a log line names it — one the player cannot see is 「某物」 (set_mname()). */
export const formatEnemyName = (name: EnemyName): string =>
	name === "something" ? "某物" : ENEMY_NAMES[name];

export const ITEM_NAMES: Readonly<Record<ItemKind, string>> = {
	"heal-potion": "治疗药水",
	weapon: "武器",
	armor: "护甲",
	"food-ration": "口粮",
	fruit: "苹果",
	"poison-potion": "毒药水",
	"teleport-scroll": "传送卷轴",
	"mapping-scroll": "地图卷轴",
	"identify-potion-scroll": "鉴定药水卷轴",
	"gain-strength-potion": "增力药水",
	"regeneration-ring": "再生戒指",
	"sustenance-ring": "饱腹戒指",
	"enchant-weapon-scroll": "强化武器卷轴",
	"enchant-armor-scroll": "强化护甲卷轴",
	"confusion-potion": "混乱药水",
	"slow-wand": "减速魔杖",
	"levitation-potion": "漂浮药水",
	"protect-armor-scroll": "保护护甲卷轴",
	"blindness-potion": "失明药水",
	"raise-level-potion": "升级药水",
	"detect-monster-potion": "侦测怪物药水",
	"remove-curse-scroll": "解咒卷轴",
	"teleport-wand": "传送魔杖",
	"stealth-ring": "潜行戒指",
	"magic-missile-wand": "魔法飞弹魔杖",
	"polymorph-wand": "变形魔杖",
	"cancellation-wand": "消除魔杖",
	"invisibility-wand": "隐形魔杖",
	"drain-life-wand": "吸命魔杖",
	"lightning-wand": "闪电魔杖",
	"cold-wand": "寒冰魔杖",
	"fire-wand": "火焰魔杖",
	"light-wand": "光明魔杖",
	"nothing-wand": "无效魔杖",
	"teleport-to-wand": "牵引魔杖",
	"haste-monster-wand": "怪物加速魔杖",
	"confuse-monster-scroll": "混乱卷轴",
	"hallucination-potion": "幻觉药水",
	"hold-monster-scroll": "定身卷轴",
	"sleep-scroll": "睡眠卷轴",
	"create-monster-scroll": "召唤卷轴",
	"aggravate-monsters-scroll": "警报卷轴",
	"scare-monster-scroll": "驱怪卷轴",
	"food-detection-scroll": "感知食物卷轴",
	"identify-armor-scroll": "鉴定护甲卷轴",
	"identify-weapon-scroll": "鉴定武器卷轴",
	"identify-ring-wand-scroll": "鉴定戒指与魔杖卷轴",
	"identify-scroll-scroll": "鉴定卷轴卷轴",
	"aggravate-monster-ring": "警报戒指",
	"protection-ring": "守护戒指",
	"add-strength-ring": "增力戒指",
	"sustain-strength-ring": "力量维持戒指",
	"adornment-ring": "装饰戒指",
	"dexterity-ring": "灵巧戒指",
	"increase-damage-ring": "增伤戒指",
	"teleportation-ring": "传送戒指",
	"maintain-armor-ring": "防锈戒指",
	"restore-strength-potion": "力量恢复药水",
	"extra-healing-potion": "强效治疗药水",
	"haste-self-potion": "加速药水",
	"see-invisible-potion": "识破隐形药水",
	"magic-detection-potion": "感知魔法药水",
	"see-invisible-ring": "识破隐形戒指",
	"searching-ring": "搜索戒指",
};

/** What each weapon and armor kind is called. */
export const EQUIPMENT_NAMES: Readonly<Record<EquipmentVariant, string>> = {
	mace: "钉锤",
	"long-sword": "长剑",
	"short-bow": "短弓",
	arrow: "箭",
	dart: "飞镖",
	shuriken: "手里剑",
	dagger: "匕首",
	"two-handed-sword": "双手剑",
	spear: "长矛",
	"leather-armor": "皮甲",
	"ring-mail": "环甲",
	"studded-leather-armor": "镶钉皮甲",
	"scale-mail": "鳞甲",
	"chain-mail": "锁子甲",
	"splint-mail": "夹板甲",
	"banded-mail": "带甲",
	"plate-mail": "板甲",
};

/** The three bolts as the log names them. */
export const BOLT_NAMES: Readonly<Record<BoltKind, string>> = {
	bolt: "闪电",
	flame: "火焰",
	ice: "寒冰",
};

/** How a death by something other than an enemy reads in the log. */
const NON_ENEMY_DEATH_MESSAGES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "饥饿难耐，倒下了……",
	trap: "死于陷阱……",
	hypothermia: "被冻住，冻死了……",
	bolt: "被自己弹回的魔杖光线击倒了……",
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
