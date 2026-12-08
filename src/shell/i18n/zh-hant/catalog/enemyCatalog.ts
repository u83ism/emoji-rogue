import {
	calculateGoldAmountMax,
	GOLD_AMOUNT_MIN,
	ICE_MONSTER_FREEZE_TURNS_MAX,
	ICE_MONSTER_FREEZE_TURNS_MIN,
	PARALYSIS_DEATH_TURNS,
	THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
	VITALITY_DRAIN_CHANCE_PERCENT,
} from "../../../../game/balance.ts";
import { ERRATIC_MOVE_CHANCE_PERCENT } from "../../../../game/enemies/turn/enemyFlight.ts";
import type { EnemyKind } from "../../../../game/events.ts";

// The monsters' habits in the Traditional Chinese catalog, translated by
// Claude from the Japanese. Numbers come interpolated from balance.ts.

/** One gold pile — the amount grows with the floor. */
const GOLD_PILE_RANGE = `第1層為${GOLD_AMOUNT_MIN}～${calculateGoldAmountMax(1)}金幣，每深一層上限增加${calculateGoldAmountMax(2) - calculateGoldAmountMax(1)}`;

export const ENEMY_BEHAVIOR: Readonly<Record<EnemyKind, string>> = {
	zombie: "沒有特殊能力。進入視野後會追來，相鄰時發動攻擊",
	bat: `會飛，離玩家較遠時每回合行動2次。但每次行動有${ERRATIC_MOVE_CHANCE_PERCENT.bat}%的機率不攻擊也不追擊，而是朝隨機方向走1步`,
	thief: `攻擊命中時會偷走金幣並消失（${GOLD_PILE_RANGE}，運氣不好時為其${THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME}倍。等級越高越容易只被偷少量）。在被偷之前打倒它，反而會掉落金幣（僅限在已到達的最深一層時）`,
	nymph:
		"攻擊命中時（沒有傷害），會偷走一件未裝備的魔法物品（藥水、捲軸、魔杖、戒指，以及帶加值的武器、護甲）然後消失。沒有可偷的東西時會留在原地",
	aquator:
		"攻擊命中時沒有傷害，但會讓裝備中的護甲生鏽，防禦力下降1（不會低於0。保護護甲捲軸可使其無效）",
	orc: "貪婪，被看見時（即使戴著潛行戒指）一定會醒來，走到玩家所在房間的金幣上守著",
	dragon:
		"只在最深處出現的最強者。每回合攻擊3次。在同一房間（通道）中與玩家位於縱、橫、斜的一條直線上且距離6以內時，每5次中有1次會噴火（6d6，遇牆反彈，彈回的火焰也會擊中其他敵人。抵抗魔法成功即可躲開）",
	yeti: "沒有特殊能力。每回合攻擊2次",
	snake: "沒有特殊能力",
	vampire: `攻擊命中時，有${VITALITY_DRAIN_CHANCE_PERCENT.vampire}%的機率永久奪走1～3點最大HP和HP`,
	scorpion: "攻擊命中時，若抵抗毒失敗，力量下降1",
	emu: "沒有特殊能力",
	kestrel: "會飛，離玩家較遠時每回合行動2次",
	hobgoblin: "沒有特殊能力。在前期一擊很重",
	centaur: "沒有特殊能力。每回合攻擊3次",
	quagga: "沒有特殊能力。每回合攻擊2次",
	rhinoceros: "沒有特殊能力，但非常堅硬，每回合攻擊3次",
	jabberwock: "沒有特殊能力，但等級最高，每回合攻擊2次",
	griffin: "沒有特殊能力。每回合攻擊2次。會飛，離玩家較遠時每回合行動2次",
	troll: "沒有特殊能力。每回合攻擊3次",
	"ice-monster": `攻擊命中時沒有傷害，但會凍住${ICE_MONSTER_FREEZE_TURNS_MIN}～${ICE_MONSTER_FREEZE_TURNS_MAX}回合無法行動。凍住期間再次被凍會累加，合計超過${PARALYSIS_DEATH_TURNS}回合就會凍死`,
	"venus-flytrap":
		"不會移動，只在相鄰時攻擊。一旦命中就會抓住玩家，無法朝任何方向行走（嘗試行走也會消耗回合，可以攻擊）。傷害首次命中為1，每次命中增加1，未命中的回合也會受到累積的傷害。打倒它或用傳送等方式離開即可恢復",
	medusa:
		"醒著時，在明亮的房間相遇或來到身邊時會凝視一次，抵抗魔法失敗會混亂約20回合（失明時、幻覺中無效）。每回合攻擊3次",
	phantom: `身體透明，相鄰之前看不見（偵測怪物藥水生效期間除外）。每次行動有${ERRATIC_MOVE_CHANCE_PERCENT.phantom}%的機率不攻擊也不追擊，而是朝隨機方向走1步`,
	wraith: `攻擊命中時，有${VITALITY_DRAIN_CHANCE_PERCENT.wraith}%的機率永久奪走1級等級，以及1～10點最大HP和HP（經驗值為0時會死亡）`,
	xeroc:
		"出生時偽裝成物品、樓梯或金幣（26層以後也會偽裝成護符），戰鬥之前看不出真面目（失明時即使戰鬥也看不出）。消除魔杖可使其現形",
};
