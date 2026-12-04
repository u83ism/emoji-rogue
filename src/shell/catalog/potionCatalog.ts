import {
	BLIND_POTION_DURATION,
	CONFUSION_POTION_DURATION,
	DETECT_MONSTER_POTION_DURATION,
	EXTRA_HEALING_POTION_DICE_SIDES,
	HALLUCINATION_POTION_DURATION,
	HASTE_EXHAUSTION_TURNS_MAX,
	HASTE_POTION_TURNS_MAX,
	HASTE_POTION_TURNS_MIN,
	HEAL_POTION_DICE_SIDES,
	LEVITATION_POTION_DURATION,
	POISON_POTION_STRENGTH_LOSS_MAX,
	SEE_INVISIBLE_POTION_DURATION,
	STRENGTH_POTION_STRENGTH_GAIN,
} from "../../game/balance.ts";
import type { PotionKind } from "../../game/events.ts";
import { type ItemCatalogEntry, toItemDrawShare } from "./catalogData.ts";

// The potion rows of the item catalog — composed into ITEM_CATALOG in
// itemCatalog.ts. Same rules as catalogData.ts: numbers interpolated from
// balance.ts, a Record over PotionKind so a new potion without an entry is
// a compile error.

export const POTION_CATALOG: Readonly<Record<PotionKind, ItemCatalogEntry>> = {
	"heal-potion": {
		catalogName: "回復薬",
		category: "薬",
		spawn: toItemDrawShare("heal-potion"),
		effect: `HPを「レベル」個の${HEAL_POTION_DICE_SIDES}面ダイス分回復する。最大HPを超える分は捨てられる代わりに、最大HPが1増える`,
	},
	"poison-potion": {
		catalogName: "毒薬",
		category: "薬",
		spawn: toItemDrawShare("poison-potion"),
		effect: `力が1〜${POISON_POTION_STRENGTH_LOSS_MAX}下がる(ダメージは無い)。幻覚が治る`,
	},
	"gain-strength-potion": {
		catalogName: "怪力の薬",
		category: "薬",
		spawn: toItemDrawShare("gain-strength-potion"),
		effect: `力が${STRENGTH_POTION_STRENGTH_GAIN}上がる(力は命中とダメージに効く)`,
	},
	"confusion-potion": {
		catalogName: "混乱の薬",
		category: "薬",
		spawn: toItemDrawShare("confusion-potion"),
		effect: `${CONFUSION_POTION_DURATION}ターンの間、移動方向がランダムになる`,
	},
	"levitation-potion": {
		catalogName: "浮遊の薬",
		category: "薬",
		spawn: toItemDrawShare("levitation-potion"),
		effect: `${LEVITATION_POTION_DURATION}ターンの間、罠を踏まなくなる`,
	},
	"blindness-potion": {
		catalogName: "盲目の薬",
		category: "薬",
		spawn: toItemDrawShare("blindness-potion"),
		effect: `約${BLIND_POTION_DURATION}ターンの間、何も見えなくなる(地図に新しく何も記録されない)。治癒の薬で治る`,
	},
	"raise-level-potion": {
		catalogName: "レベルアップの薬",
		category: "薬",
		spawn: toItemDrawShare("raise-level-potion"),
		effect: "レベルが1上がる(経験値は消費しない)",
	},
	"detect-monster-potion": {
		catalogName: "索敵の薬",
		category: "薬",
		spawn: toItemDrawShare("detect-monster-potion"),
		effect: `${DETECT_MONSTER_POTION_DURATION}ターンの間、視界外の敵も見える。飲んでも正体は分からない`,
	},
	"hallucination-potion": {
		catalogName: "幻覚の薬",
		category: "薬",
		spawn: toItemDrawShare("hallucination-potion"),
		effect: `${HALLUCINATION_POTION_DURATION}ターンの間、敵の見た目だけが惑わされる(実際の種類・強さ・行動は変わらない)`,
	},
	"restore-strength-potion": {
		catalogName: "力の回復の薬",
		category: "薬",
		spawn: toItemDrawShare("restore-strength-potion"),
		effect:
			"下がった力をこれまでの最大値まで戻す(怪力の指輪の分はそのまま上乗せ)",
	},
	"extra-healing-potion": {
		catalogName: "超回復の薬",
		category: "薬",
		spawn: toItemDrawShare("extra-healing-potion"),
		effect: `レベル×1d${EXTRA_HEALING_POTION_DICE_SIDES}回復する。満タンを超えると最大HPが1(大きく超えれば2)上がる。盲目と幻覚も治る`,
	},
	"haste-self-potion": {
		catalogName: "加速の薬",
		category: "薬",
		spawn: toItemDrawShare("haste-self-potion"),
		effect: `${HASTE_POTION_TURNS_MIN}〜${HASTE_POTION_TURNS_MAX}ターンの間、敵1回の行動につき2回動ける。加速中にもう1本飲むと疲れ果てて0〜${HASTE_EXHAUSTION_TURNS_MAX}ターン気を失い、加速も切れる`,
	},
	"see-invisible-potion": {
		catalogName: "透明視の薬",
		category: "薬",
		spawn: toItemDrawShare("see-invisible-potion"),
		effect: `約${SEE_INVISIBLE_POTION_DURATION}ターンの間、透明な敵(ファントム)が見えるようになる。重ねて飲むと時間が延びる`,
	},
	"magic-detection-potion": {
		catalogName: "魔法感知の薬",
		category: "薬",
		spawn: toItemDrawShare("magic-detection-potion"),
		effect:
			"飲むとその階の魔法の品(薬・巻物・指輪・杖・魔除け・補正のある武器と防具)と、それを持つ敵の場所がそのターンだけ地図に出る。何も無ければ一瞬妙な感じがするだけ。見つかったときだけ正体が分かる",
	},
};
