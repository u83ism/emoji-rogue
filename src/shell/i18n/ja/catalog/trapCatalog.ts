import {
	ARROW_TRAP_DAMAGE_DICE,
	BEAR_TRAP_STUCK_TURNS,
	DART_TRAP_DAMAGE_DICE,
	MAX_TRAPS_PER_FLOOR,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../../../../game/balance.ts";
import type { TrapKind } from "../../../../game/events.ts";

// The traps' sentences in the catalog. Numbers inside are ALWAYS
// interpolated from balance.ts constants — never typed by hand — so a
// balance change regenerates into correct prose.

/** Every trap kind shares one placement rule (floor/traps.ts). */
export const TRAP_SPAWN_DESCRIPTION = `N階ではN/10の確率で罠が置かれ、その数は1〜N/4個(最大${MAX_TRAPS_PER_FLOOR}個)。8種のどれも同じ確率`;

export const TRAP_EFFECTS: Readonly<Record<TrapKind, string>> = {
	trapdoor: "次のフロアへ強制落下する",
	arrow: `矢が飛んでくる(レベルより1低い相手の攻撃と同じ当たりやすさ)。当たると${ARROW_TRAP_DAMAGE_DICE.count}d${ARROW_TRAP_DAMAGE_DICE.sides}ダメージ、外れると矢が足元に落ちる`,
	"sleeping-gas": `ダメージはないが${SLEEPING_GAS_TRAP_PARALYSIS_DURATION}ターン眠り込んで動けなくなる`,
	bear: `ダメージはないが、${BEAR_TRAP_STUCK_TURNS}回移動しようとするまでその場から動けない(攻撃や持ち物はそのまま使える)`,
	teleport: "フロア内のランダムな床へ飛ばされる",
	dart: `毒矢が飛んでくる。防具が硬いほど外れやすく、当たると${DART_TRAP_DAMAGE_DICE.count}d${DART_TRAP_DAMAGE_DICE.sides}ダメージ。さらに毒へのセーブに失敗すると力が1下がる(力の維持の指輪で防げる)`,
	rust: "ダメージはないが装備中の防具が錆びつき防御力が1下がる(防具保護の巻物・防錆の指輪で防げる)",
	mysterious: "不思議な感覚がするだけで、何も起きない",
};
