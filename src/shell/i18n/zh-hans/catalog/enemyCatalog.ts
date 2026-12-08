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

// The monsters' habits in the Simplified Chinese catalog, translated by
// Claude from the Japanese. Numbers come interpolated from balance.ts.

/** One gold pile — the amount grows with the floor. */
const GOLD_PILE_RANGE = `第1层为${GOLD_AMOUNT_MIN}～${calculateGoldAmountMax(1)}金币，每深一层上限增加${calculateGoldAmountMax(2) - calculateGoldAmountMax(1)}`;

export const ENEMY_BEHAVIOR: Readonly<Record<EnemyKind, string>> = {
	zombie: "没有特殊能力。进入视野后会追来，相邻时发动攻击",
	bat: `会飞，离玩家较远时每回合行动2次。但每次行动有${ERRATIC_MOVE_CHANCE_PERCENT.bat}%的概率不攻击也不追击，而是朝随机方向走1步`,
	thief: `攻击命中时会偷走金币并消失（${GOLD_PILE_RANGE}，运气不好时为其${THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME}倍。等级越高越容易只被偷少量）。在被偷之前打倒它，反而会掉落金币（仅限在已到达的最深一层时）`,
	nymph:
		"攻击命中时（没有伤害），会偷走一件未装备的魔法物品（药水、卷轴、魔杖、戒指，以及带加值的武器、护甲）然后消失。没有可偷的东西时会留在原地",
	aquator:
		"攻击命中时没有伤害，但会让装备中的护甲生锈，防御力下降1（不会低于0。保护护甲卷轴可使其无效）",
	orc: "贪婪，被看见时（即使戴着潜行戒指）一定会醒来，走到玩家所在房间的金币上守着",
	dragon:
		"只在最深处出现的最强者。每回合攻击3次。在同一房间（通道）中与玩家位于纵、横、斜的一条直线上且距离6以内时，每5次中有1次会喷火（6d6，遇墙反弹，弹回的火焰也会击中其他敌人。抵抗魔法成功即可躲开）",
	yeti: "没有特殊能力。每回合攻击2次",
	snake: "没有特殊能力",
	vampire: `攻击命中时，有${VITALITY_DRAIN_CHANCE_PERCENT.vampire}%的概率永久夺走1～3点最大HP和HP`,
	scorpion: "攻击命中时，若抵抗毒失败，力量下降1",
	emu: "没有特殊能力",
	kestrel: "会飞，离玩家较远时每回合行动2次",
	hobgoblin: "没有特殊能力。在前期一击很重",
	centaur: "没有特殊能力。每回合攻击3次",
	quagga: "没有特殊能力。每回合攻击2次",
	rhinoceros: "没有特殊能力，但非常坚硬，每回合攻击3次",
	jabberwock: "没有特殊能力，但等级最高，每回合攻击2次",
	griffin: "没有特殊能力。每回合攻击2次。会飞，离玩家较远时每回合行动2次",
	troll: "没有特殊能力。每回合攻击3次",
	"ice-monster": `攻击命中时没有伤害，但会冻住${ICE_MONSTER_FREEZE_TURNS_MIN}～${ICE_MONSTER_FREEZE_TURNS_MAX}回合无法行动。冻住期间再次被冻会累加，合计超过${PARALYSIS_DEATH_TURNS}回合就会冻死`,
	"venus-flytrap":
		"不会移动，只在相邻时攻击。一旦命中就会抓住玩家，无法朝任何方向行走（尝试行走也会消耗回合，可以攻击）。伤害首次命中为1，每次命中增加1，未命中的回合也会受到累积的伤害。打倒它或用传送等方式离开即可恢复",
	medusa:
		"醒着时，在明亮的房间相遇或来到身边时会凝视一次，抵抗魔法失败会混乱约20回合（失明时、幻觉中无效）。每回合攻击3次",
	phantom: `身体透明，相邻之前看不见（侦测怪物药水生效期间除外）。每次行动有${ERRATIC_MOVE_CHANCE_PERCENT.phantom}%的概率不攻击也不追击，而是朝随机方向走1步`,
	wraith: `攻击命中时，有${VITALITY_DRAIN_CHANCE_PERCENT.wraith}%的概率永久夺走1级等级，以及1～10点最大HP和HP（经验值为0时会死亡）`,
	xeroc:
		"出生时伪装成物品、楼梯或金币（26层以后也会伪装成护符），战斗之前看不出真面目（失明时即使战斗也看不出）。消除魔杖可使其现形",
};
