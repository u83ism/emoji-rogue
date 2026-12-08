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

// The catalog in Traditional Chinese, translated by Claude from the
// Japanese: the words the in-game 圖鑑 is built from (catalog/catalog.ts
// lays them out). Numbers come interpolated from balance.ts.

const formatSpawn = (spawn: SpawnInfo): string => {
	switch (spawn.type) {
		case "guaranteed":
			return `每層必定${spawn.countPerFloor}個`;
		case "chance":
			return `每層${spawn.percent}%`;
		case "share":
			return `物品的${spawn.percent.toFixed(1)}%`;
	}
};

export const CATALOG_TEXT: CatalogText = {
	page: {
		demoTitle: "繪文字Rogue（瀏覽器版）",
		title: "圖鑑 — 繪文字Rogue",
		description:
			"繪文字Rogue的全部敵人、物品、陷阱一覽。數值與原作Rogue 5.4相同。",
		siteName: "繪文字Rogue",
		playLabel: "▶ 遊玩",
		catalogLabel: "圖鑑",
	},
	documentTitle: "# emoji-rogue 圖鑑（敵人、物品、陷阱）",
	generatedNote:
		"<!-- GENERATED from src/shell/i18n/zh-hant/catalog/ — 請勿手動編輯 -->",
	formatSpawn,
	formatFloorRange: (firstFloor, lastFloor) =>
		lastFloor === undefined
			? `${firstFloor}層以後`
			: `${firstFloor}～${lastFloor}層`,
	enemies: {
		heading: "## 敵人一覽",
		paragraphs: [
			`能力值完全照搬原作Rogue 5.4的表。HP由每個個體「等級」個${ENEMY_HP_DICE_SIDES}面骰決定。AC越小越難被攻擊命中。攻擊按「/」分隔的數量每回合進行命中判定，命中幾次就受到幾次骰子的傷害（護甲只會讓攻擊更難命中，不會減少傷害）。經驗值會在表中數值的基礎上，根據該個體的HP追加。`,
			`每個房間有${ROOM_GOLD_CHANCE_PERCENT}%的機率放置1堆金幣，有金幣的房間有${ROOM_ENEMY_CHANCE_PERCENT_WITH_GOLD}%、沒有的房間有${ROOM_ENEMY_CHANCE_PERCENT_WITHOUT_GOLD}%的機率配置1隻敵人。層越深，種類越強。另外，經過約70回合後，每4回合有1/6的機率，在玩家不在的某個房間出現醒著的遊蕩敵人（不會出現在通道裡）（出現後再等待約70回合。冰怪、盜賊、寧芙、捕蠅草、擬物怪、龍不會遊蕩）。房間裡的敵人以睡眠狀態出現，相鄰或在視野內時每回合有一定機率醒來。龍、寧芙必定，炸脖龍70%、巨魔50%、美杜莎40%、擬物怪和熊30%、獅鷲和吸血鬼20%、半人馬和獸人15%的機率，在被放入房間時持有1件物品（僅當該層是到目前為止最深的一層時），打倒後會掉落在原地。玩家被凍住、被催眠、飢餓階段變化後，直到下一次從無法行動的狀態恢復為止，敵人的攻擊命中判定+${NOT_RUNNING_HIT_BONUS}（原作5.4的ISRUN。原作在冒險開始時也會加上，這裡作為bug修正了）。`,
		],
		columns: ["圖示", "名字", "等級", "AC", "攻擊", "經驗值", "出現層", "習性"],
		behavior: ENEMY_BEHAVIOR,
	},
	items: {
		heading: "## 物品一覽",
		paragraphs: [
			"「拾取時的顯示」與名字不同的物品，在使用（或鑑定）之前不知道真面目。藥水按種類鑑定，一旦弄清真面目，本局之後都會以真名顯示。",
		],
		columns: ["圖示", "名字", "分類", "拾取時的顯示", "出現", "效果"],
		categoryNames: {
			potion: "藥水",
			scroll: "捲軸",
			wand: "魔杖",
			ring: "戒指",
			equipment: "裝備",
			food: "食物",
		},
		entries: ITEM_CATALOG,
	},
	weapons: {
		heading: "## 武器",
		paragraphs: [
			"原作Rogue 5.4的9種武器。「裝備」是用該武器攻擊時、「投擲」是從背包投出時（飛向選定方向，擊中最先碰到的敵人）的骰子（徒手為1d4）。裝備中的武器無法投擲。投出的武器命中則失去，未命中則落在敵人附近。「一次拾取數量」為多個的武器在背包中合併占1格。「出現比」是撿到的武器為該種類的比例。冒險開始時裝備命中+1、傷害+1的釘錘，並帶著命中+1的短弓和25～39支箭。",
		],
		columns: ["圖示", "名字", "裝備", "投擲", "一次拾取數量", "出現比"],
		formatHurl: (hurl, launcher, bare) =>
			launcher === undefined
				? hurl
				: `${hurl}（僅在裝備${launcher}時。否則為${bare}）`,
		formatStack: (stackMin, stackMax) =>
			stackMax > 1 ? `${stackMin}～${stackMax}個` : "1個",
	},
	armor: {
		heading: "## 護甲",
		paragraphs: [
			`原作Rogue 5.4的8種護甲。防禦力為「${UNARMORED_ARMOR_CLASS}－AC」，每1點讓敵人的命中率下降5個百分點。只有皮甲不會生鏽。冒險開始時裝備防禦力+1的環甲。`,
		],
		columns: ["圖示", "名字", "防禦力", "AC", "出現比", "備註"],
		formatTwinNote: (twinName, worthDifference) =>
			`性能與${twinName}相同。${
				worthDifference > 0
					? "帶回時的分數較高"
					: worthDifference < 0
						? "帶回時的分數較低"
						: "帶回時的分數也相同"
			}`,
	},
	traps: {
		heading: "## 陷阱一覽",
		paragraphs: [
			"陷阱在踩到之前看不見，觸發一次就會消失。漂浮中任何陷阱都不會觸發。只放置在房間內側（遠離出入口的格子）。",
		],
		columns: ["圖示", "名字", "出現", "效果"],
		effects: TRAP_EFFECTS,
		spawnDescription: TRAP_SPAWN_DESCRIPTION,
	},
	reading: {
		glyphColumn: "圖示",
		nameColumn: "名字",
		descriptionColumns: ["習性", "效果", "備註"],
		sectionSuffixes: ["一覽"],
	},
};
