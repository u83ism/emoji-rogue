import {
	NOT_RUNNING_HIT_BONUS,
	ROOM_ENEMY_CHANCE_PERCENT_WITH_GOLD,
	ROOM_ENEMY_CHANCE_PERCENT_WITHOUT_GOLD,
	ROOM_GOLD_CHANCE_PERCENT,
	UNARMORED_ARMOR_CLASS,
} from "../../../../game/balance.ts";
import { ENEMY_HP_DICE_SIDES } from "../../../../game/enemies/enemyStats.ts";
import type { SpawnInfo } from "../../../catalog/catalogData.ts";
import type { CatalogText } from "../../../catalog/catalogText.ts";
import { ENEMY_BEHAVIOR } from "./enemyCatalog.ts";
import { ITEM_CATALOG } from "./itemCatalog.ts";
import { TRAP_EFFECTS, TRAP_SPAWN_DESCRIPTION } from "./trapCatalog.ts";

// The catalog in Simplified Chinese, translated by Claude from the
// Japanese: the words the in-game 图鉴 is built from (catalog/catalog.ts
// lays them out). Numbers come interpolated from balance.ts.

const formatSpawn = (spawn: SpawnInfo): string => {
	switch (spawn.type) {
		case "guaranteed":
			return `每层必定${spawn.countPerFloor}个`;
		case "chance":
			return `每层${spawn.percent}%`;
		case "share":
			return `物品的${spawn.percent.toFixed(1)}%`;
	}
};

export const CATALOG_TEXT: CatalogText = {
	page: {
		demoTitle: "绘文字Rogue（浏览器版）",
		title: "图鉴 — 绘文字Rogue",
		description:
			"绘文字Rogue的全部敌人、物品、陷阱一览。数值与原作Rogue 5.4相同。",
		siteName: "绘文字Rogue",
		playLabel: "▶ 游玩",
		catalogLabel: "图鉴",
	},
	documentTitle: "# emoji-rogue 图鉴（敌人、物品、陷阱）",
	generatedNote:
		"<!-- GENERATED from src/shell/i18n/zh-hans/catalog/ — 请勿手动编辑 -->",
	formatSpawn,
	formatFloorRange: (firstFloor, lastFloor) =>
		lastFloor === undefined
			? `${firstFloor}层以后`
			: `${firstFloor}～${lastFloor}层`,
	enemies: {
		heading: "## 敌人一览",
		paragraphs: [
			`能力值完全照搬原作Rogue 5.4的表。HP由每个个体「等级」个${ENEMY_HP_DICE_SIDES}面骰决定。AC越小越难被攻击命中。攻击按「/」分隔的数量每回合进行命中判定，命中几次就受到几次骰子的伤害（护甲只会让攻击更难命中，不会减少伤害）。经验值会在表中数值的基础上，根据该个体的HP追加。`,
			`每个房间有${ROOM_GOLD_CHANCE_PERCENT}%的概率放置1堆金币，有金币的房间有${ROOM_ENEMY_CHANCE_PERCENT_WITH_GOLD}%、没有的房间有${ROOM_ENEMY_CHANCE_PERCENT_WITHOUT_GOLD}%的概率配置1只敌人。层越深，种类越强。另外，经过约70回合后，每4回合有1/6的概率，在玩家不在的某个房间出现醒着的游荡敌人（不会出现在通道里）（出现后再等待约70回合。冰怪、盗贼、宁芙、捕蝇草、拟物怪、龙不会游荡）。房间里的敌人以睡眠状态出现，相邻或在视野内时每回合有一定概率醒来。龙、宁芙必定，炸脖龙70%、巨魔50%、美杜莎40%、拟物怪和熊30%、狮鹫和吸血鬼20%、半人马和兽人15%的概率，在被放入房间时持有1件物品（仅当该层是到目前为止最深的一层时），打倒后会掉落在原地。玩家被冻住、被催眠、饥饿阶段变化后，直到下一次从无法行动的状态恢复为止，敌人的攻击命中判定+${NOT_RUNNING_HIT_BONUS}（原作5.4的ISRUN。原作在冒险开始时也会加上，这里作为bug修正了）。`,
		],
		columns: ["图标", "名字", "等级", "AC", "攻击", "经验值", "出现层", "习性"],
		behavior: ENEMY_BEHAVIOR,
	},
	items: {
		heading: "## 物品一览",
		paragraphs: [
			"「拾取时的显示」与名字不同的物品，在使用（或鉴定）之前不知道真面目。药水按种类鉴定，一旦弄清真面目，本局之后都会以真名显示。",
		],
		columns: ["图标", "名字", "分类", "拾取时的显示", "出现", "效果"],
		categoryNames: {
			potion: "药水",
			scroll: "卷轴",
			wand: "魔杖",
			ring: "戒指",
			equipment: "装备",
			food: "食物",
		},
		entries: ITEM_CATALOG,
	},
	weapons: {
		heading: "## 武器",
		paragraphs: [
			"原作Rogue 5.4的9种武器。「装备」是用该武器攻击时、「投掷」是从背包投出时（飞向选定方向，击中最先碰到的敌人）的骰子（徒手为1d4）。装备中的武器无法投掷。投出的武器命中则失去，未命中则落在敌人附近。「一次拾取数量」为多个的武器在背包中合并占1格。「出现比」是捡到的武器为该种类的比例。冒险开始时装备命中+1、伤害+1的钉锤，并带着命中+1的短弓和25～39支箭。",
		],
		columns: ["图标", "名字", "装备", "投掷", "一次拾取数量", "出现比"],
		formatHurl: (hurl, launcher, bare) =>
			launcher === undefined
				? hurl
				: `${hurl}（仅在装备${launcher}时。否则为${bare}）`,
		formatStack: (stackMin, stackMax) =>
			stackMax > 1 ? `${stackMin}～${stackMax}个` : "1个",
	},
	armor: {
		heading: "## 护甲",
		paragraphs: [
			`原作Rogue 5.4的8种护甲。防御力为「${UNARMORED_ARMOR_CLASS}－AC」，每1点让敌人的命中率下降5个百分点。只有皮甲不会生锈。冒险开始时装备防御力+1的环甲。`,
		],
		columns: ["图标", "名字", "防御力", "AC", "出现比", "备注"],
		formatTwinNote: (twinName, worthDifference) =>
			`性能与${twinName}相同。${
				worthDifference > 0
					? "带回时的分数较高"
					: worthDifference < 0
						? "带回时的分数较低"
						: "带回时的分数也相同"
			}`,
	},
	traps: {
		heading: "## 陷阱一览",
		paragraphs: [
			"陷阱在踩到之前看不见，触发一次就会消失。漂浮中任何陷阱都不会触发。只放置在房间内侧（远离出入口的格子）。",
		],
		columns: ["图标", "名字", "出现", "效果"],
		effects: TRAP_EFFECTS,
		spawnDescription: TRAP_SPAWN_DESCRIPTION,
	},
	reading: {
		glyphColumn: "图标",
		nameColumn: "名字",
		descriptionColumns: ["习性", "效果", "备注"],
		sectionSuffixes: ["一览"],
	},
};
