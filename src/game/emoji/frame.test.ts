import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../initialState.ts";
import { deriveNextTurnState } from "../nextTurnState.ts";
import { deriveExploredState } from "../vision.ts";
import { ENEMY_GLYPHS } from "./enemyGlyphs.ts";
import { buildFrameGrid } from "./frame.ts";

describe("buildFrameGrid", () => {
	const state = buildArenaGameState(5, 4, 1);
	const grid = buildFrameGrid(state);

	it("produces a row-major grid of the map's dimensions", () => {
		expect(grid.length).toBe(4);
		for (const row of grid) {
			expect(row.length).toBe(5);
		}
	});

	it("draws walls, floors, and the player with their glyphs", () => {
		expect(grid[0]?.[0]?.glyph).toBe("🧱");
		expect(grid[1]?.[1]?.glyph).toBe("🟫");
		expect(grid[state.player.y]?.[state.player.x]?.glyph).toBe("🧑");
	});

	it("follows the player as the state advances", () => {
		const moved = deriveNextTurnState(state, {
			type: "move",
			payload: { direction: "west" },
		});
		const nextGrid = buildFrameGrid(moved);
		expect(nextGrid[moved.player.y]?.[moved.player.x]?.glyph).toBe("🧑");
		expect(nextGrid[state.player.y]?.[state.player.x]?.glyph).toBe("🟫");
	});

	it("draws enemies only while they are visible", () => {
		/* 30x5 arena: player (15,2), radius 8 */
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		} as const;
		const seen = {
			...wide,
			enemies: [{ ...zombie, x: 20, y: 2 }] /* distance 5 */,
		};
		expect(buildFrameGrid(seen)[2]?.[20]?.glyph).toBe("🧟");

		/* out of the room (a corridor shows only the tiles around) */
		const hidden = {
			...wide,
			rooms: [],
			enemies: [{ ...zombie, x: 27, y: 2 }] /* distance 12 */,
		};
		expect(buildFrameGrid(hidden)[2]?.[27]?.glyph).not.toBe("🧟");
	});

	it("draws enemies outside FOV too while detectMonstersTurnsRemaining is active", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		} as const;
		const detecting = {
			...wide,
			detectMonstersTurnsRemaining: 5,
			enemies: [{ ...zombie, x: 27, y: 2 }] /* distance 12, normally hidden */,
		};
		expect(buildFrameGrid(detecting)[2]?.[27]?.glyph).toBe("🧟");
	});

	it("draws bats with their own glyph, distinct from zombies", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const bat = {
			kind: "bat",
			hp: 1,
			maxHp: 1,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		} as const;
		const seen = { ...wide, enemies: [{ ...bat, x: 20, y: 2 }] };
		expect(buildFrameGrid(seen)[2]?.[20]?.glyph).toBe("🦇");
	});

	it("draws thieves with their own glyph", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const thief = {
			kind: "thief",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		} as const;
		const seen = { ...wide, enemies: [{ ...thief, x: 20, y: 2 }] };
		expect(buildFrameGrid(seen)[2]?.[20]?.glyph).toBe("👺");
	});

	it("draws the player as a skull once the run has ended in death", () => {
		const dead = { ...state, status: "dead" as const };
		expect(buildFrameGrid(dead)[state.player.y]?.[state.player.x]?.glyph).toBe(
			"💀",
		);

		/* quitting is not dying — the player glyph stays */
		const exited = { ...state, status: "exited" as const };
		expect(
			buildFrameGrid(exited)[state.player.y]?.[state.player.x]?.glyph,
		).toBe("🧑");
	});

	it("draws the player celebrating once the run has ended in victory", () => {
		const won = { ...state, status: "won" as const };
		expect(buildFrameGrid(won)[state.player.y]?.[state.player.x]?.glyph).toBe(
			"🎉",
		);
	});

	it("renders the three vision layers", () => {
		/* a 30x3 corridor (no room: only the tiles around show), the player starting at (15,1) */
		const start = buildArenaGameState(30, 3, 1);
		const corridor = deriveExploredState({
			...start,
			rooms: [],
			explored: start.explored.map((column) => column.map(() => false)),
		});
		const west = { type: "move", payload: { direction: "west" } } as const;
		const moved = deriveNextTurnState(
			deriveNextTurnState(corridor, west),
			west,
		); /* (13,1) */
		const layered = buildFrameGrid(moved);

		/* visible layer: emoji, and the painted passage (outside every room, the floor is a passage) */
		expect(layered[1]?.[12]).toEqual({ glyph: "　", bg: "#505050" });
		expect(layered[1]?.[13]?.glyph).toBe("🧑");
		/* remembered layer: silhouettes (next to the start, now out of sight) */
		expect(layered[1]?.[16]).toEqual({ glyph: "　", bg: "#3d3d3d" });
		expect(layered[0]?.[16]).toEqual({ glyph: "　", bg: "#666666" });
		/* unexplored layer: darkness */
		expect(layered[1]?.[29]).toEqual({ glyph: "　" });
	});

	it("draws a weapon with its own glyph, distinct from potions", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const weapon = {
			x: 12,
			y: 2,
			kind: "weapon" as const,
			identity: {
				itemId: 1,
				cursed: false,
				weaponKind: "long-sword" as const,
				hitBonus: 1,
				damageBonus: 1,
				quantity: 1,
			},
		}; /* distance 3 */
		expect(buildFrameGrid({ ...wide, items: [weapon] })[2]?.[12]?.glyph).toBe(
			"🔪",
		);
	});

	it("draws armor with its own glyph, distinct from weapons", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const armor = {
			x: 12,
			y: 2,
			kind: "armor" as const,
			identity: {
				itemId: 1,
				cursed: false,
				armorKind: "ring-mail" as const,
				defenseBonus: 1,
				rustProtected: false,
			},
		}; /* distance 3 */
		expect(buildFrameGrid({ ...wide, items: [armor] })[2]?.[12]?.glyph).toBe(
			"🦺",
		);
	});

	it("draws a scroll with its glyph", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const scroll = {
			x: 12,
			y: 2,
			kind: "teleport-scroll" as const,
		}; /* distance 3 */
		expect(buildFrameGrid({ ...wide, items: [scroll] })[2]?.[12]?.glyph).toBe(
			"📜",
		);
	});

	it("draws every scroll kind with the same glyph — category art is fixed, identity comes from the name", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const mapping = {
			x: 12,
			y: 2,
			kind: "mapping-scroll" as const,
		}; /* distance 3 */
		const identify = {
			x: 12,
			y: 2,
			kind: "identify-potion-scroll" as const,
		};
		expect(buildFrameGrid({ ...wide, items: [mapping] })[2]?.[12]?.glyph).toBe(
			"📜",
		);
		expect(buildFrameGrid({ ...wide, items: [identify] })[2]?.[12]?.glyph).toBe(
			"📜",
		);
	});

	it("draws poison and strength potions with the same glyph as a real potion (unidentified)", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const poison = { x: 12, y: 2, kind: "poison-potion" as const };
		const strength = { x: 12, y: 2, kind: "gain-strength-potion" as const };
		expect(buildFrameGrid({ ...wide, items: [poison] })[2]?.[12]?.glyph).toBe(
			"💊",
		);
		expect(buildFrameGrid({ ...wide, items: [strength] })[2]?.[12]?.glyph).toBe(
			"💊",
		);
	});

	it("draws visible potions, with enemies taking precedence", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const potion = {
			x: 12,
			y: 2,
			kind: "heal-potion" as const,
		}; /* distance 3 */
		expect(buildFrameGrid({ ...wide, items: [potion] })[2]?.[12]?.glyph).toBe(
			"💊",
		);

		const covered = {
			...wide,
			items: [potion],
			enemies: [
				{
					x: 12,
					y: 2,
					kind: "zombie" as const,
					hp: 2,
					maxHp: 2,
					awake: true,
					speed: "normal" as const,
					held: false,
					carried: [],
					mean: false,
					gazeUsed: false,
					confused: false,
					cancelled: false,
					invisible: false,
				},
			],
		};
		expect(buildFrameGrid(covered)[2]?.[12]?.glyph).toBe("🧟");

		/* out of sight (distance 12): not drawn */
		const far = { ...wide, rooms: [], items: [{ ...potion, x: 27 }] };
		expect(buildFrameGrid(far)[2]?.[27]?.glyph).not.toBe("💊");
	});

	it("draws visible gold piles, with items taking precedence", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const pile = { x: 12, y: 2, amount: 5 }; /* distance 3 */
		expect(buildFrameGrid({ ...wide, goldPiles: [pile] })[2]?.[12]?.glyph).toBe(
			"💰",
		);

		const covered = {
			...wide,
			goldPiles: [pile],
			items: [{ x: 12, y: 2, kind: "heal-potion" as const }],
		};
		expect(buildFrameGrid(covered)[2]?.[12]?.glyph).toBe("💊");

		/* out of sight (distance 12): not drawn */
		const far = { ...wide, rooms: [], goldPiles: [{ ...pile, x: 27 }] };
		expect(buildFrameGrid(far)[2]?.[27]?.glyph).not.toBe("💰");
	});

	it("draws the staircase while visible, enemies take precedence on it", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const seen = {
			...wide,
			stairs: { x: 18, y: 2, direction: "down" as const },
		}; /* distance 3 */
		expect(buildFrameGrid(seen)[2]?.[18]?.glyph).toBe("🔽");

		const covered = {
			...seen,
			enemies: [
				{
					x: 18,
					y: 2,
					kind: "zombie" as const,
					hp: 2,
					maxHp: 2,
					awake: true,
					speed: "normal" as const,
					held: false,
					carried: [],
					mean: false,
					gazeUsed: false,
					confused: false,
					cancelled: false,
					invisible: false,
				},
			],
		};
		expect(buildFrameGrid(covered)[2]?.[18]?.glyph).toBe("🧟");
	});

	it("remembers a seen staircase with its own silhouette color", () => {
		/* stairs at (16,2), next to the start (15,2) in a corridor, out of sight
		 * after moving west twice — like the layered test above */
		const wide = buildArenaGameState(30, 5, 1);
		const withStairs = deriveExploredState({
			...wide,
			rooms: [],
			explored: wide.explored.map((column) => column.map(() => false)),
			stairs: { x: 16, y: 2 },
		});
		const west = { type: "move", payload: { direction: "west" } } as const;
		const moved = deriveNextTurnState(
			deriveNextTurnState(withStairs, west),
			west,
		);
		const layered = buildFrameGrid(moved);
		expect(layered[2]?.[16]).toEqual({ glyph: "　", bg: "#26454a" });
		/* an unexplored staircase gives nothing away */
		const unseen = {
			...moved,
			stairs: { x: 28, y: 3 },
			explored: wide.explored.map((column) => column.map(() => false)),
		};
		expect(
			buildFrameGrid({ ...unseen, player: { x: 13, y: 2 } })[3]?.[28],
		).toEqual({
			glyph: "　",
		});
	});

	it("draws the enemy's real glyph while not hallucinating", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			x: 20,
			y: 2,
		} as const;
		const state = { ...wide, enemies: [zombie] };
		expect(buildFrameGrid(state)[2]?.[20]?.glyph).toBe("🧟");
	});

	it("draws a decoy glyph while hallucinating, without touching the enemy's real kind", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			x: 20,
			y: 2,
		} as const;
		const state = {
			...wide,
			enemies: [zombie],
			hallucinatingTurnsRemaining: 5,
		};
		const glyph = buildFrameGrid(state)[2]?.[20]?.glyph;
		expect(glyph).not.toBe("🧟");
		expect(state.enemies[0]?.kind).toBe("zombie"); /* unchanged in state */
	});

	it("hallucination decoy glyphs are deterministic for the same state", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			x: 20,
			y: 2,
		} as const;
		const state = {
			...wide,
			enemies: [zombie],
			hallucinatingTurnsRemaining: 5,
		};
		expect(buildFrameGrid(state)[2]?.[20]?.glyph).toBe(
			buildFrameGrid(state)[2]?.[20]?.glyph,
		);
	});

	it("a phantom is not drawn even within FOV unless adjacent", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const phantom = {
			kind: "phantom",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: true,
			x: 20,
			y: 2,
		} as const; /* distance 5 — visible FOV, but not adjacent */
		const state = { ...wide, enemies: [phantom] };
		expect(buildFrameGrid(state)[2]?.[20]?.glyph).not.toBe("🫥");
	});

	it("an adjacent phantom stays unseen — only seeing invisible shows it (original Rogue's see_monst())", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const phantom = {
			kind: "phantom",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: true,
			x: 16,
			y: 2,
		} as const; /* distance 1 from player at (15,2) */
		const state = { ...wide, enemies: [phantom] };
		expect(buildFrameGrid(state)[2]?.[16]?.glyph).not.toBe("🫥");
		const seeing = { ...state, seeInvisibleTurnsRemaining: 10 };
		expect(buildFrameGrid(seeing)[2]?.[16]?.glyph).toBe("🫥");
		const ringed = {
			...state,
			inventory: [
				{
					itemId: 1,
					kind: "see-invisible-ring" as const,
					equipped: true,
					cursed: false,
				},
			],
		};
		expect(buildFrameGrid(ringed)[2]?.[16]?.glyph).toBe("🫥");
	});

	it("a detected phantom is drawn even without adjacency", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const phantom = {
			kind: "phantom",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: true,
			x: 27,
			y: 2,
		} as const; /* distance 12, normally hidden even for a non-phantom */
		const state = {
			...wide,
			detectMonstersTurnsRemaining: 5,
			enemies: [phantom],
		};
		expect(buildFrameGrid(state)[2]?.[27]?.glyph).toBe("🫥");
	});

	it("a disguised xeroc draws as its disguise, not its own glyph", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const xeroc = {
			kind: "xeroc",
			hp: 4,
			maxHp: 4,
			awake: false,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			disguise: "gold",
			x: 20,
			y: 2,
		} as const;
		const state = { ...wide, enemies: [xeroc] };
		expect(buildFrameGrid(state)[2]?.[20]?.glyph).toBe("💰");
	});

	it("a disguised xeroc shown only by detection draws its real form (original Rogue's turn_see())", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const xeroc = {
			kind: "xeroc",
			hp: 4,
			maxHp: 4,
			awake: false,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			disguise: "gold",
		} as const;
		const far = {
			...wide,
			rooms: [],
			detectMonstersTurnsRemaining: 5,
			enemies: [{ ...xeroc, x: 27, y: 2 }] /* distance 12, out of sight */,
		};
		expect(buildFrameGrid(far)[2]?.[27]?.glyph).toBe("🪙");
		const near = { ...far, enemies: [{ ...xeroc, x: 16, y: 2 }] };
		expect(buildFrameGrid(near)[2]?.[16]?.glyph).toBe("💰");
	});

	it("a xeroc without a disguise (unmasked or cancelled) draws its real glyph", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const xeroc = {
			kind: "xeroc",
			hp: 4,
			maxHp: 4,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			x: 20,
			y: 2,
		} as const;
		const state = { ...wide, enemies: [xeroc] };
		expect(buildFrameGrid(state)[2]?.[20]?.glyph).toBe("🪙");
	});

	it("a disguised xeroc in sight draws as a different thing each turn while hallucinating, never a monster (original Rogue's visuals())", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const xeroc = {
			kind: "xeroc",
			hp: 4,
			maxHp: 4,
			awake: false,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			disguise: "gold",
			x: 20,
			y: 2,
		} as const;
		const state = {
			...wide,
			enemies: [xeroc],
			hallucinatingTurnsRemaining: 5,
		};
		const monsterGlyphs = Object.values(ENEMY_GLYPHS).map((cell) => cell.glyph);
		const drawn = new Set(
			Array.from(
				{ length: 26 },
				(_, turn) =>
					buildFrameGrid({ ...state, turnsOnCurrentFloor: turn })[2]?.[20]
						?.glyph,
			),
		);
		expect(drawn.size).toBeGreaterThan(1);
		for (const glyph of drawn) {
			expect(glyph).toBeDefined();
			expect(monsterGlyphs).not.toContain(glyph);
		}
	});

	it("hallucination decoy glyphs change as turnsOnCurrentFloor advances", () => {
		const wide = buildArenaGameState(30, 5, 1);
		const zombie = {
			kind: "zombie",
			hp: 2,
			maxHp: 2,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
			x: 20,
			y: 2,
		} as const;
		const base = {
			...wide,
			enemies: [zombie],
			hallucinatingTurnsRemaining: 5,
		};
		const first = buildFrameGrid({ ...base, turnsOnCurrentFloor: 0 })[2]?.[20]
			?.glyph;
		const second = buildFrameGrid({ ...base, turnsOnCurrentFloor: 1 })[2]?.[20]
			?.glyph;
		expect(first).not.toBe(second);
	});
});

describe("doors", () => {
	it("draws a room's doorway as 🚪 in sight, and a brown silhouette remembered", () => {
		/* a 9x5 arena — one room (1..7, 1..3) — with its west wall opened at (0,2) */
		const arena = buildArenaGameState(9, 5, 1);
		const terrain = arena.terrain.map((column, x) =>
			column.map((tile, y) => (x === 0 && y === 2 ? 0 : tile)),
		);
		const state = { ...arena, terrain };
		expect(buildFrameGrid(state)[2]?.[0]).toEqual({ glyph: "🚪" });
		/* the remembered door, out of sight in a dark room */
		const dark = {
			...state,
			player: { x: 6, y: 2 },
			rooms: [{ x1: 1, y1: 1, x2: 7, y2: 3, dark: true, maze: false }],
		};
		expect(buildFrameGrid(dark)[2]?.[0]).toEqual({
			glyph: "　",
			bg: "#5a3a1a",
		});
	});

	it("draws a maze's floor as passage, and its open edge as no door", () => {
		/* the same opened arena, but the room is a maze */
		const arena = buildArenaGameState(9, 5, 1);
		const terrain = arena.terrain.map((column, x) =>
			column.map((tile, y) => (x === 0 && y === 2 ? 0 : tile)),
		);
		const maze = {
			...arena,
			terrain,
			player: { x: 1, y: 2 },
			rooms: [{ x1: 1, y1: 1, x2: 7, y2: 3, dark: false, maze: true }],
		};
		const grid = buildFrameGrid(maze);
		const passage = buildFrameGrid({ ...maze, rooms: [] })[2]?.[2];
		expect(grid[2]?.[2]).toEqual(passage);
		expect(grid[2]?.[0]).toEqual(passage);
		expect(grid[2]?.[0]).not.toEqual({ glyph: "🚪" });
	});

	it("draws a passage apart from a room's floor, seen and remembered", () => {
		/* the 2026-12-01 report: two passages side by side read as a dark room */
		const start = buildArenaGameState(30, 5, 1);
		const room = { x1: 1, y1: 1, x2: 10, y2: 3, dark: false, maze: false };
		const withRoom = deriveExploredState({
			...start,
			rooms: [room],
			player: { x: 9, y: 2 },
			explored: start.explored.map((column) => column.map(() => false)),
		});
		const inRoom = buildFrameGrid(withRoom);
		expect(inRoom[2]?.[5]?.glyph).toBe("🟫");
		/* the room's wall ring is the room's, not a passage */
		expect(inRoom[2]?.[11]).not.toEqual({ glyph: "　", bg: "#505050" });
		const east = { type: "move", payload: { direction: "east" } } as const;
		const moved = deriveNextTurnState(
			deriveNextTurnState(
				deriveNextTurnState(deriveNextTurnState(withRoom, east), east),
				east,
			),
			east,
		); /* (13,2), out in the passage */
		const outside = buildFrameGrid(moved);
		expect(outside[2]?.[14]).toEqual({ glyph: "　", bg: "#505050" });
		expect(outside[2]?.[5]).toEqual({ glyph: "　", bg: "#262626" });
	});
});
