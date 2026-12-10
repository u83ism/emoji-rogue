import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { DungeonRoom, Enemy, GameState, Position } from "../game/state.ts";
import { deriveDashSession, isDashStopped } from "./dash.ts";
import type { Session } from "./session.ts";

const zombie = (x: number, y: number): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: 2,
	maxHp: 2,
	awake: false,
	speed: "normal",
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
});

/* the arena is one lit room, x and y 1..7; its player stands at (4,4) */
const arena = (changes: Partial<GameState> = {}): GameState => ({
	...buildArenaGameState(9, 9, 1),
	stairs: { x: 1, y: 1 },
	...changes,
});

/** A map drawn in rows: `#` rock or wall, anything else open floor. */
const drawMap = (
	rows: readonly string[],
	rooms: readonly DungeonRoom[],
	player: Position,
): GameState => {
	const width = rows[0]?.length ?? 0;
	const base = buildArenaGameState(width, rows.length, 1);
	return {
		...base,
		terrain: Array.from({ length: width }, (_, x) =>
			rows.map((row) => (row[x] === "#" ? 1 : 0)),
		),
		rooms,
		player,
		stairs: { x: 0, y: 0 },
	};
};

const toSession = (state: GameState): Session => ({
	state,
	replay: { width: state.width, height: state.height, seed: 1, actions: [] },
});

const dash = (
	state: GameState,
	direction: Parameters<typeof deriveDashSession>[1],
) => deriveDashSession(toSession(state), direction);

describe("deriveDashSession", () => {
	it("walks to the wall, each step an ordinary move in the replay", () => {
		const after = dash(arena(), "east");
		expect(after.state.player).toEqual({ x: 7, y: 4 });
		expect(after.replay?.actions).toEqual([
			{ type: "move", payload: { direction: "east" } },
			{ type: "move", payload: { direction: "east" } },
			{ type: "move", payload: { direction: "east" } },
		]);
	});

	it("takes no step, and no turn, straight into a wall", () => {
		const session = toSession(arena({ player: { x: 7, y: 4 } }));
		expect(deriveDashSession(session, "east")).toBe(session);
	});

	it("stops short of an item lying ahead", () => {
		const after = dash(
			arena({ items: [{ x: 7, y: 4, kind: "food-ration" }] }),
			"east",
		);
		expect(after.state.player).toEqual({ x: 6, y: 4 });
	});

	it("looks at the tiles square beside a diagonal run too, as look() does", () => {
		/* running up-right from (4,4): at (5,3) the food at (6,4) is beside, not behind */
		const after = dash(
			arena({ items: [{ x: 6, y: 4, kind: "food-ration" }] }),
			"northeast",
		);
		expect(after.state.player).toEqual({ x: 5, y: 3 });
	});

	it("goes on past an enemy already in view, stopping short of it", () => {
		const after = dash(arena({ enemies: [zombie(7, 4)] }), "east");
		expect(after.state.player).toEqual({ x: 6, y: 4 });
	});

	it("goes on past an enemy left behind", () => {
		const after = dash(arena({ enemies: [zombie(1, 7)] }), "east");
		expect(after.state.player).toEqual({ x: 7, y: 4 });
	});

	it("stops at a corridor's turning, where the next step would hit rock", () => {
		const corridor = drawMap(
			["#########", "#.....###", "#####.###", "#########"],
			[],
			{ x: 1, y: 1 },
		);
		expect(dash(corridor, "east").state.player).toEqual({ x: 5, y: 1 });
	});

	it("stops at a fork in a corridor", () => {
		const corridor = drawMap(
			["#########", "#.......#", "#####.###", "#########"],
			[],
			{ x: 1, y: 1 },
		);
		expect(dash(corridor, "east").state.player).toEqual({ x: 5, y: 1 });
	});

	it("stops before a doorway ahead, then on it, then runs down the corridor", () => {
		const room = { x1: 1, y1: 1, x2: 4, y2: 3, dark: false, maze: false };
		const map = drawMap(
			[
				"############",
				"#....#######",
				"#...........",
				"#....#######",
				"############",
			],
			[room],
			{ x: 1, y: 2 },
		);
		const beforeDoor = dash(map, "east");
		expect(beforeDoor.state.player).toEqual({ x: 4, y: 2 });
		const onDoor = deriveDashSession(beforeDoor, "east");
		expect(onDoor.state.player).toEqual({ x: 5, y: 2 });
		expect(deriveDashSession(onDoor, "east").state.player).toEqual({
			x: 11,
			y: 2,
		});
	});
});

describe("isDashStopped", () => {
	const before = arena();
	const target = { x: 5, y: 4 };
	const stepped = arena({ player: target });

	it("goes on after a quiet step", () => {
		expect(isDashStopped(before, stepped, target, "east")).toBe(false);
	});

	it("stops when an enemy comes into view", () => {
		const after = { ...stepped, enemies: [zombie(1, 7)] };
		expect(isDashStopped(before, after, target, "east")).toBe(true);
	});

	it("stops when the player is hit (original Rogue's attack())", () => {
		const after = { ...stepped, playerHp: before.playerHp - 1 };
		expect(isDashStopped(before, after, target, "east")).toBe(true);
	});

	it("stops when the hunger stage changes", () => {
		const after = { ...stepped, hungerStage: "hungry" as const };
		expect(isDashStopped(before, after, target, "east")).toBe(true);
	});

	it("stops when the step did not land where it was meant to", () => {
		const after = arena({ player: { x: 4, y: 5 } });
		expect(isDashStopped(before, after, target, "east")).toBe(true);
	});

	it("stops on the stairs", () => {
		const after = { ...stepped, stairs: target };
		expect(
			isDashStopped({ ...before, stairs: target }, after, target, "east"),
		).toBe(true);
	});
});
