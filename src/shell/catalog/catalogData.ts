import type { ItemKind } from "../../game/events.ts";
import { calculateItemDrawSharePercent } from "../../game/floor/spawnTable.ts";

// How things appear on a floor, for the catalog — the same in every
// language; each language's catalogText.ts words it (formatSpawn).

/** How something appears on a floor — formatted by a language's CatalogText.formatSpawn. */
export type SpawnInfo =
	| { readonly type: "guaranteed"; readonly countPerFloor: number }
	| { readonly type: "chance"; readonly percent: number }
	/** An item's share of one item draw (floor/spawnTable.ts) — see toItemDrawShare. */
	| { readonly type: "share"; readonly percent: number };

/** How often a found item is `kind`, original Rogue's way (floor/spawnTable.ts). */
export const toItemDrawShare = (kind: ItemKind): SpawnInfo => ({
	type: "share",
	percent: calculateItemDrawSharePercent(kind),
});
