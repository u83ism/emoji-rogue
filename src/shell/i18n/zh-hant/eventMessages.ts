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

/** The log line for `event`, in Traditional Chinese — translated by Claude from i18n/ja/eventMessages.ts. */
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
				? `受到${formatEnemyName(event.payload.by)}的攻擊，受到${event.payload.damage}點傷害`
				: `被${formatEnemyName(event.payload.by)}擊中了`;
		case "enemy-hit":
			return `對${formatEnemyName(event.payload.target)}造成了${event.payload.damage}點傷害`;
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
			return `下到了第${event.payload.floor}層`;
		case "floor-ascended":
			return `上到了第${event.payload.floor}層`;
		case "amulet-obtained":
			return "得到了岩德的護符！";
		case "game-won":
			return "帶著岩德的護符回到了地面！";
		case "player-hungry":
			return "開始感到餓了";
		case "player-weak":
			return "餓得使不上力氣了";
		case "player-fainted":
			return "餓得昏了過去！";
		case "gold-collected":
			return `得到了${event.payload.amount}金幣`;
		case "player-teleported":
			/* a trap logs itself first; the ring's jump is just this */
			return event.payload.source === "teleport-scroll"
				? "讀了捲軸。被傳送了！"
				: "被傳送了！";
		case "gold-stolen":
			return event.payload.amount > 0
				? `被${ENEMY_NAMES.thief}偷走了${event.payload.amount}金幣！`
				: `遭到${ENEMY_NAMES.thief}襲擊，但什麼也沒被偷走`;
		case "item-stolen":
			return `${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}被${ENEMY_NAMES.nymph}偷走了！`;
		case "armor-rust-blocked":
			return "護甲上的鏽立刻消失了！";
		case "armor-rusted":
			return `裝備中的護甲生鏽了！防禦力下降了${event.payload.amount}`;
		case "missile-hit":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}。對${formatEnemyName(event.payload.target)}造成${event.payload.damage}點傷害`;
		case "missile-landed":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}，但什麼也沒打中`;
		case "missile-missed":
			return `投出了${EQUIPMENT_NAMES[event.payload.variant]}，但沒有打中${formatEnemyName(event.payload.target)}`;
		case "wand-struck":
			return `魔杖射出的魔法飛彈貫穿了${formatEnemyName(event.payload.target)}！造成了${event.payload.damage}點傷害！`;
		case "magic-missile-vanished":
			return `魔法飛彈在擊中${formatEnemyName(event.payload.target)}之前化作一縷煙消失了`;
		case "confusion-faded":
			return "不再混亂了";
		case "enemy-slowed":
			return `魔杖之力讓${formatEnemyName(event.payload.target)}的動作變慢了！`;
		case "bolt-hit":
			return `${BOLT_NAMES[event.payload.kind]}擊中了${formatEnemyName(event.payload.target)}！造成${event.payload.damage}點傷害`;
		case "bolt-missed":
			return `${BOLT_NAMES[event.payload.kind]}擦過${formatEnemyName(event.payload.target)}飛走了`;
		case "bolt-deflected":
			return "火焰打在龍身上偏開了";
		case "bolt-dodged":
			return `躲開了彈回的${BOLT_NAMES[event.payload.kind]}`;
		case "player-bolted":
			return `被彈回的${BOLT_NAMES[event.payload.kind]}擊中！受到${event.payload.damage}點傷害`;
		case "enemy-polymorphed":
			return `被魔杖之光照到的敵人變成了${formatEnemyName(event.payload.target)}！`;
		case "enemy-pulled":
			return `魔杖之力把${formatEnemyName(event.payload.target)}拉到了眼前！`;
		case "enemy-hasted":
			return `魔杖之力讓${formatEnemyName(event.payload.target)}變快了！`;
		case "enemy-unslowed":
			return `魔杖之力讓${formatEnemyName(event.payload.target)}的動作恢復了`;
		case "enemy-slowed-removed":
			return `魔杖之力讓${formatEnemyName(event.payload.target)}的速度恢復了`;
		case "levitation-faded":
			return "漂浮的效果消失了";
		case "blindness-faded":
			return "眼睛又能看見了";
		case "player-leveled-up":
			return `等級提升了！（Lv.${event.payload.level}）`;
		case "see-invisible-faded":
			return "看不見隱形的東西了";
		case "haste-faded":
			return "動作恢復了原來的速度";
		case "paralysis-faded":
			return "身體能動了";
		case "detect-monsters-faded":
			return "感覺不到敵人的氣息了";
		case "enemy-gold-drop":
			return `${formatEnemyName(event.payload.by)}掉落了金幣！得到了${event.payload.amount}金幣`;
		case "enemy-teleported":
			return `魔杖之力把${formatEnemyName(event.payload.target)}送到了別處！`;
		case "enemy-confused":
			return `${formatEnemyName(event.payload.target)}似乎陷入了混亂`;
		case "player-flamed":
			return `被${ENEMY_NAMES.dragon}的火焰燒到！受到${event.payload.damage}點傷害`;
		case "enemy-flamed":
			return `火焰擊中了${formatEnemyName(event.payload.target)}！造成${event.payload.damage}點傷害`;
		case "flame-dodged":
			return `躲開了${ENEMY_NAMES.dragon}的火焰`;
		case "hands-stopped-glowing":
			return "雙手的紅光消失了";
		case "hallucination-faded":
			return "幻覺消退了";
		case "enemy-held":
			return `讀了${formatItemDisplayName("hold-monster-scroll", identifiedItemKinds, undefined, appearances)}。${formatEnemyName(event.payload.target)}停止了行動！`;
		case "player-drained":
			return `被${formatEnemyName(event.payload.by)}吸走了生命力，身體一下子虛弱了。最大HP下降了${event.payload.maxHpLost}`;
		case "player-level-drained":
			return `等級降到了${event.payload.level}`;
		case "player-gazed":
			return `受到了${ENEMY_NAMES.medusa}的凝視。頭暈目眩！`;
		case "player-strength-drained":
			return `毒性發作，力量下降了${event.payload.strengthLost}`;
		case "player-frozen":
			return `被${ENEMY_NAMES["ice-monster"]}凍住了！${event.payload.turns}回合無法行動`;
		case "xeroc-revealed":
			return `等等！是${ENEMY_NAMES.xeroc}！`;
		case "player-held":
			return `被${formatEnemyName(event.payload.by)}抓住，動彈不得！`;
		case "player-attack-missed":
			return `沒有打中${formatEnemyName(event.payload.target)}`;
		case "enemy-attack-missed":
			return `${formatEnemyName(event.payload.by)}的攻擊落空了`;
	}
};
