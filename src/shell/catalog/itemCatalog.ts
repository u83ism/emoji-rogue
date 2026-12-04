import {
	ARMOR_CURSE_CHANCE_PERCENT,
	ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT,
	ENCHANT_ARMOR_BONUS,
	ENCHANT_WEAPON_BONUS,
	FOOD_AWFUL_CHANCE_PERCENT,
	FOOD_DROUGHT_FLOOR_LIMIT,
	FOOD_RATION_RESTORE_MAX,
	FOOD_RATION_RESTORE_MIN,
	FOUND_BONUS_ADJUSTMENT_MAX,
	FOUND_BONUS_ADJUSTMENT_MIN,
	HOLD_MONSTER_SCROLL_RANGE,
	PLAYER_MAX_FOOD,
	PLAYER_START_FOOD,
	SLEEP_SCROLL_TURNS_MAX,
	SLEEP_SCROLL_TURNS_MIN,
	WEAPON_CURSE_CHANCE_PERCENT,
	WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT,
} from "../../game/balance.ts";
import type { ItemKind } from "../../game/events.ts";
import { type ItemCatalogEntry, toItemDrawShare } from "./catalogData.ts";
import { POTION_CATALOG } from "./potionCatalog.ts";
import { RING_CATALOG } from "./ringCatalog.ts";
import { WAND_CATALOG } from "./wandCatalog.ts";

// The scroll/weapon/armor/food rows of the item catalog, composed with
// POTION_CATALOG, RING_CATALOG and WAND_CATALOG into the full Record<ItemKind, ...> — the
// annotation makes a kind missing from any of the three a compile error.
// Same rules as catalogData.ts: numbers always interpolated from balance.ts.

export const ITEM_CATALOG: Readonly<Record<ItemKind, ItemCatalogEntry>> = {
	...POTION_CATALOG,
	...RING_CATALOG,
	...WAND_CATALOG,
	"teleport-scroll": {
		catalogName: "テレポートの巻物",
		category: "巻物",
		spawn: toItemDrawShare("teleport-scroll"),
		effect: "フロア内のランダムな床へ瞬間移動する",
	},
	"mapping-scroll": {
		catalogName: "地図の巻物",
		category: "巻物",
		spawn: toItemDrawShare("mapping-scroll"),
		effect: "フロア全体の地形が既踏破になる。隠し扉・隠し通路も開く",
	},
	"identify-potion-scroll": {
		catalogName: "薬識別の巻物",
		category: "巻物",
		spawn: toItemDrawShare("identify-potion-scroll"),
		effect:
			"持っている薬を1つ選び、その種類の正体が判明する(本家の「薬の識別」の巻物。薬を持っていなければ何も起きずに無くなる)",
	},
	"confuse-monster-scroll": {
		catalogName: "混乱の巻物",
		category: "巻物",
		spawn: toItemDrawShare("confuse-monster-scroll"),
		effect:
			"読むと両手が赤く光り、次に攻撃(投げ物・魔法の矢も)を当てた敵を混乱させる。混乱した敵は5回に4回でたらめに動き、そのたびに1/20の確率で正気に戻る",
	},
	"sleep-scroll": {
		catalogName: "眠りの巻物",
		category: "巻物",
		spawn: toItemDrawShare("sleep-scroll"),
		effect: `読むと${SLEEP_SCROLL_TURNS_MIN}〜${SLEEP_SCROLL_TURNS_MAX}ターン眠り込んで動けなくなる`,
	},
	"create-monster-scroll": {
		catalogName: "召喚の巻物",
		category: "巻物",
		spawn: toItemDrawShare("create-monster-scroll"),
		effect:
			"周り8マスのどこかに、その階の敵が1体現れる(空きが無ければ何も起きない)",
	},
	"identify-scroll-scroll": {
		catalogName: "巻物識別の巻物",
		category: "巻物",
		spawn: toItemDrawShare("identify-scroll-scroll"),
		effect: `読むと持っている巻物を1つ選び、その種類の正体が分かる(巻物を持っていなければ無駄になる)`,
	},
	"identify-ring-wand-scroll": {
		catalogName: "指輪・杖識別の巻物",
		category: "巻物",
		spawn: toItemDrawShare("identify-ring-wand-scroll"),
		effect: `読むと持っている指輪か杖を1つ選び、その種類の正体と、その品の値(指輪の+・杖の残り回数)が分かる(どちらも持っていなければ無駄になる)`,
	},
	"identify-weapon-scroll": {
		catalogName: "武器識別の巻物",
		category: "巻物",
		spawn: toItemDrawShare("identify-weapon-scroll"),
		effect: `読むと持っている武器を1つ選び、その命中・ダメージの補正が分かる(装備していなくても持ち物欄に出る。武器を持っていなければ無駄になる)`,
	},
	"identify-armor-scroll": {
		catalogName: "防具識別の巻物",
		category: "巻物",
		spawn: toItemDrawShare("identify-armor-scroll"),
		effect: `読むと持っている防具を1つ選び、その防御力が分かる(装備していなくても持ち物欄に出る。防具を持っていなければ無駄になる)`,
	},
	"food-detection-scroll": {
		catalogName: "食料感知の巻物",
		category: "巻物",
		spawn: toItemDrawShare("food-detection-scroll"),
		effect: `読むとその階の食料の場所がそのターンだけ地図に出る(食料が無ければ鼻がむずむずするだけ)。食料があったときだけ正体が分かる`,
	},
	"scare-monster-scroll": {
		catalogName: "怪物よけの巻物",
		category: "巻物",
		spawn: toItemDrawShare("scare-monster-scroll"),
		effect: `床に置いてあると、敵はそのマスに入れず、その上に立つプレイヤーも攻撃できない。読んでも遠くで笑い声が聞こえるだけ。一度拾ってから置くと、次に拾うときに塵になって消える。読んでも正体は分からない`,
	},
	"aggravate-monsters-scroll": {
		catalogName: "警報の巻物",
		category: "巻物",
		spawn: toItemDrawShare("aggravate-monsters-scroll"),
		effect: "その階の敵が全員目を覚ます",
	},
	"hold-monster-scroll": {
		catalogName: "束縛の巻物",
		category: "巻物",
		spawn: toItemDrawShare("hold-monster-scroll"),
		effect: `周囲${HOLD_MONSTER_SCROLL_RANGE}マス以内の起きている敵を、攻撃されるまでその場で止める(いなければ何も起きずに無くなる)`,
	},
	"enchant-weapon-scroll": {
		catalogName: "武器強化の巻物",
		category: "巻物",
		spawn: toItemDrawShare("enchant-weapon-scroll"),
		effect: `装備中の武器の命中補正かダメージ補正のどちらか(半々)を${ENCHANT_WEAPON_BONUS}恒久的に上げ、呪いも解く(武器を装備していなければ何も起きずに無くなる)`,
	},
	"enchant-armor-scroll": {
		catalogName: "防具強化の巻物",
		category: "巻物",
		spawn: toItemDrawShare("enchant-armor-scroll"),
		effect: `装備中の防具の防御力を${ENCHANT_ARMOR_BONUS}恒久的に上げ、呪いも解く(防具を装備していなければ何も起きずに無くなる)`,
	},
	"protect-armor-scroll": {
		catalogName: "防具保護の巻物",
		category: "巻物",
		spawn: toItemDrawShare("protect-armor-scroll"),
		effect:
			"装備中の防具を錆びなくする(アクエーターの錆攻撃を無効化。防具を装備していなければ何も起きずに無くなる)",
	},
	"remove-curse-scroll": {
		catalogName: "解呪の巻物",
		category: "巻物",
		spawn: toItemDrawShare("remove-curse-scroll"),
		effect: "装備中で呪われている武器・防具・指輪を全て解呪する",
	},
	weapon: {
		catalogName: "武器",
		category: "装備",
		spawn: toItemDrawShare("weapon"),
		effect: `9種類のどれか(下の「武器の種類」)。装備すると攻撃のダメージが素手の1d4からその武器のダイスに変わる。装備していない武器は投げられる。個体ごとに命中補正とダメージ補正を持つ。${WEAPON_CURSE_CHANCE_PERCENT}%で呪われており、外せなくなるうえ命中補正が${FOUND_BONUS_ADJUSTMENT_MIN}〜${FOUND_BONUS_ADJUSTMENT_MAX}低い。${WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT}%で最初から強化されており命中補正が${FOUND_BONUS_ADJUSTMENT_MIN}〜${FOUND_BONUS_ADJUSTMENT_MAX}高い。どちらも装備するまで分からない`,
	},
	armor: {
		catalogName: "防具",
		category: "装備",
		spawn: toItemDrawShare("armor"),
		effect: `8種類のどれか(下の「防具の種類」)。装備すると種類ごとの防御力が付き、敵の攻撃が当たりにくくなる(ダメージは減らない)。${ARMOR_CURSE_CHANCE_PERCENT}%で呪われており、外せなくなるうえ防御力が${FOUND_BONUS_ADJUSTMENT_MIN}〜${FOUND_BONUS_ADJUSTMENT_MAX}低い。${ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT}%で最初から強化されており防御力が${FOUND_BONUS_ADJUSTMENT_MIN}〜${FOUND_BONUS_ADJUSTMENT_MAX}高い。どちらも装備するまで分からない`,
	},
	"food-ration": {
		catalogName: "食料",
		category: "食料",
		spawn: toItemDrawShare("food-ration"),
		effect: `満腹度を${FOOD_RATION_RESTORE_MIN}〜${FOOD_RATION_RESTORE_MAX}回復する(上限${PLAYER_MAX_FOOD}。開始時は${PLAYER_START_FOOD}で、1ターンに1減る)。${FOOD_AWFUL_CHANCE_PERCENT}%でひどい味がして、経験値が1増える。最初から1個持っている。食料の出ない階が${FOOD_DROUGHT_FLOOR_LIMIT}階を超えて続くと、次のアイテムは必ず食料になる`,
	},
	fruit: {
		catalogName: "りんご",
		category: "食料",
		spawn: toItemDrawShare("fruit"),
		effect: `食料と同じく満腹度を${FOOD_RATION_RESTORE_MIN}〜${FOOD_RATION_RESTORE_MAX}回復する。ひどい味がすることは無く、経験値は増えない(本家のスライムモールド)`,
	},
};
