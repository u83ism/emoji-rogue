import type { GameEvent, ItemKind } from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import { isDungeonEvent } from "../eventGroups.ts";
import { formatDungeonEvent } from "./dungeonEventMessages.ts";
import {
	BOLT_NAMES,
	ENEMY_NAMES,
	EQUIPMENT_NAMES,
	formatDeathMessage,
	formatEnemyName,
	formatItemDisplayName,
} from "./gameNames.ts";
import { formatItemUseEvent } from "./itemEventMessages.ts";

/** The log line for `event`, in Simplified Chinese — translated by Claude from i18n/ja/eventMessages.ts. */
export const formatEvent = (
	event: GameEvent,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
): string => {
	if (isDungeonEvent(event)) {
		return formatDungeonEvent(event);
	}
	switch (event.type) {
		case "player-hit" /* 0 for the aquator (its attacks just rust) and the nymph (0d0) */:
			return event.payload.damage > 0
				? `受到${formatEnemyName(event.payload.by)}的攻击，受到${event.payload.damage}点伤害`
				: `被${formatEnemyName(event.payload.by)}击中了`;
		case "enemy-hit":
			return `对${formatEnemyName(event.payload.target)}造成了${event.payload.damage}点伤害`;
		case "enemy-defeated":
			return `打倒了${formatEnemyName(event.payload.target)}！`;
		case "player-healed":
		case "item-picked-up":
		case "inventory-full":
		case "item-dropped":
		case "weapon-equipped":
		case "armor-equipped":
		case "item-unequipped":
		case "equip-blocked-cursed":
		case "curse-revealed":
		case "ring-hands-full":
		case "armor-already-worn":
		case "strength-restored":
		case "player-hasted":
		case "player-fell-asleep":
		case "monster-created":
		case "monsters-aggravated":
		case "hands-glowing":
		case "player-sees-invisible":
		case "player-exhausted":
		case "wand-empty":
		case "scroll-wasted":
		case "items-decursed":
		case "player-ate":
		case "player-poisoned":
		case "floor-mapped":
		case "item-kind-identified":
		case "player-strengthened":
		case "ring-equipped":
		case "weapon-enchanted":
		case "armor-enchanted":
		case "armor-protected":
		case "player-confused":
		case "player-levitated":
		case "player-blinded":
		case "player-detected-monsters":
		case "player-hallucinated":
			return formatItemUseEvent(event, identifiedItemKinds, appearances);
		case "player-died":
			return formatDeathMessage(event.payload.by);
		case "floor-descended":
			return `下到了第${event.payload.floor}层`;
		case "floor-ascended":
			return `上到了第${event.payload.floor}层`;
		case "amulet-obtained":
			return "得到了岩德的护符！";
		case "game-won":
			return "带着岩德的护符回到了地面！";
		case "player-hungry":
			return "开始感到饿了";
		case "player-weak":
			return "饿得使不上力气了";
		case "player-fainted":
			return "饿得昏了过去！";
		case "gold-collected":
			return `得到了${event.payload.amount}金币`;
		case "player-teleported":
			/* a trap logs itself first; the ring's jump is just this */
			return event.payload.source === "teleport-scroll"
				? "读了卷轴。被传送了！"
				: "被传送了！";
		case "gold-stolen":
			return event.payload.amount > 0
				? `被${ENEMY_NAMES.thief}偷走了${event.payload.amount}金币！`
				: `遭到${ENEMY_NAMES.thief}袭击，但什么也没被偷走`;
		case "item-stolen":
			return `${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}被${ENEMY_NAMES.nymph}偷走了！`;
		case "armor-rust-blocked":
			return "护甲上的锈立刻消失了！";
		case "armor-rusted":
			return `装备中的护甲生锈了！防御力下降了${event.payload.amount}`;
		case "missile-hit":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}。对${formatEnemyName(event.payload.target)}造成${event.payload.damage}点伤害`;
		case "missile-landed":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}，但什么也没打中`;
		case "missile-missed":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}，但没有打中${formatEnemyName(event.payload.target)}`;
		case "wand-struck":
			return `魔杖射出的魔法飞弹贯穿了${formatEnemyName(event.payload.target)}！造成了${event.payload.damage}点伤害！`;
		case "magic-missile-vanished":
			return `魔法飞弹在击中${formatEnemyName(event.payload.target)}之前化作一缕烟消失了`;
		case "confusion-faded":
			return "不再混乱了";
		case "enemy-slowed":
			return `魔杖之力让${formatEnemyName(event.payload.target)}的动作变慢了！`;
		case "bolt-hit":
			return `${BOLT_NAMES[event.payload.kind]}击中了${formatEnemyName(event.payload.target)}！造成${event.payload.damage}点伤害`;
		case "bolt-missed":
			return `${BOLT_NAMES[event.payload.kind]}擦过${formatEnemyName(event.payload.target)}飞走了`;
		case "bolt-deflected":
			return "火焰打在龙身上偏开了";
		case "bolt-dodged":
			return `躲开了弹回的${BOLT_NAMES[event.payload.kind]}`;
		case "player-bolted":
			return `被弹回的${BOLT_NAMES[event.payload.kind]}击中！受到${event.payload.damage}点伤害`;
		case "enemy-polymorphed":
			return `被魔杖之光照到的敌人变成了${formatEnemyName(event.payload.target)}！`;
		case "enemy-pulled":
			return `魔杖之力把${formatEnemyName(event.payload.target)}拉到了眼前！`;
		case "enemy-hasted":
			return `魔杖之力让${formatEnemyName(event.payload.target)}变快了！`;
		case "enemy-unslowed":
			return `魔杖之力让${formatEnemyName(event.payload.target)}的动作恢复了`;
		case "enemy-slowed-removed":
			return `魔杖之力让${formatEnemyName(event.payload.target)}的速度恢复了`;
		case "levitation-faded":
			return "漂浮的效果消失了";
		case "blindness-faded":
			return "眼睛又能看见了";
		case "player-leveled-up":
			return `等级提升了！（Lv.${event.payload.level}）`;
		case "see-invisible-faded":
			return "看不见隐形的东西了";
		case "haste-faded":
			return "动作恢复了原来的速度";
		case "paralysis-faded":
			return "身体能动了";
		case "detect-monsters-faded":
			return "感觉不到敌人的气息了";
		case "enemy-gold-drop":
			return `${formatEnemyName(event.payload.by)}掉落了金币！得到了${event.payload.amount}金币`;
		case "enemy-teleported":
			return `魔杖之力把${formatEnemyName(event.payload.target)}送到了别处！`;
		case "enemy-confused":
			return `${formatEnemyName(event.payload.target)}似乎陷入了混乱`;
		case "player-flamed":
			return `被${ENEMY_NAMES.dragon}的火焰烧到！受到${event.payload.damage}点伤害`;
		case "enemy-flamed":
			return `火焰击中了${formatEnemyName(event.payload.target)}！造成${event.payload.damage}点伤害`;
		case "flame-dodged":
			return `躲开了${ENEMY_NAMES.dragon}的火焰`;
		case "hands-stopped-glowing":
			return "双手的红光消失了";
		case "hallucination-faded":
			return "幻觉消退了";
		case "enemy-held":
			return `读了${formatItemDisplayName("hold-monster-scroll", identifiedItemKinds, undefined, appearances)}。${formatEnemyName(event.payload.target)}停止了行动！`;
		case "player-drained":
			return `被${formatEnemyName(event.payload.by)}吸走了生命力，身体一下子虚弱了。最大HP下降了${event.payload.maxHpLost}`;
		case "player-level-drained":
			return `等级降到了${event.payload.level}`;
		case "player-gazed":
			return `受到了${ENEMY_NAMES.medusa}的凝视。头晕目眩！`;
		case "player-strength-drained":
			return `毒性发作，力量下降了${event.payload.strengthLost}`;
		case "player-frozen":
			return `被${ENEMY_NAMES["ice-monster"]}冻住了！${event.payload.turns}回合无法行动`;
		case "xeroc-revealed":
			return `等等！是${ENEMY_NAMES.xeroc}！`;
		case "player-held":
			return `被${formatEnemyName(event.payload.by)}抓住，动弹不得！`;
		case "player-attack-missed":
			return `没有打中${formatEnemyName(event.payload.target)}`;
		case "enemy-attack-missed":
			return `${formatEnemyName(event.payload.by)}的攻击落空了`;
	}
};
