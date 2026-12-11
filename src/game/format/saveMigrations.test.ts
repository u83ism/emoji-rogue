import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSaveFileContent } from "./saveFormat.ts";
import { migrateSaveState } from "./saveMigrations.ts";

const withEvents = (events: readonly unknown[]) => ({ turn: 3, events });

describe("migrateSaveState", () => {
	it("leaves a state of the current format as it is", () => {
		const state = withEvents([{ type: "player-held", payload: {} }]);
		expect(migrateSaveState(state, 105, 105)).toEqual({
			ok: true,
			value: state,
		});
	});

	it("has no conversion from before 1.0.0, from a newer format or from no number", () => {
		for (const version of [103, 106, "104", undefined]) {
			expect(migrateSaveState(withEvents([]), version, 105).ok).toBe(false);
		}
	});

	it("rewords format 104's log as format 105 has it", () => {
		const migrated = migrateSaveState(
			withEvents([
				{ type: "enemy-hit", payload: { target: "zombie", damage: 3 } },
				{ type: "enemy-slowed", payload: { target: "zombie" } },
				{ type: "enemy-slowed-removed", payload: { target: "zombie" } },
				{ type: "enemy-hasted", payload: { target: "zombie" } },
				{ type: "enemy-unslowed", payload: { target: "zombie" } },
				{ type: "enemy-polymorphed", payload: { target: "bat" } },
				{ type: "enemy-pulled", payload: { target: "zombie" } },
				{ type: "enemy-teleported", payload: { target: "zombie" } },
				{ type: "enemy-gold-drop", payload: { by: "thief", amount: 40 } },
				{ type: "monster-created", payload: { target: "bat" } },
				{ type: "monster-created", payload: {} },
				{ type: "enemy-held", payload: { target: "zombie" } },
				{ type: "enemy-held", payload: { target: "bat" } },
				{ type: "player-held", payload: { by: "venus-flytrap" } },
				{ type: "enemy-held", payload: { target: "orc" } },
				{ type: "player-gazed", payload: { turns: 6 } },
			]),
			104,
			105,
		);
		expect(migrated).toEqual({
			ok: true,
			value: {
				itemNicknames: [],
				...withEvents([
					{ type: "enemy-hit", payload: { target: "zombie", damage: 3 } },
					{ type: "monster-creation-failed", payload: {} },
					/* one scroll's two lines become one; a later scroll's stays its own */
					{ type: "monsters-held", payload: { count: 2 } },
					{ type: "player-held", payload: {} },
					{ type: "monsters-held", payload: { count: 1 } },
					{ type: "player-gazed", payload: { turns: 6, by: "medusa" } },
				]),
			},
		});
	});

	it("gives a format 104 run no nicknames", () => {
		expect(migrateSaveState({ turn: 3 }, 104, 105)).toEqual({
			ok: true,
			value: { turn: 3, itemNicknames: [] },
		});
	});

	it("loads the format 104 fixture with those events in its log", () => {
		const fixture = JSON.parse(
			readFileSync(
				new URL("./fixtures/save-format-104.json", import.meta.url),
				"utf8",
			),
		);
		const content = JSON.stringify({
			...fixture,
			state: {
				...fixture.state,
				events: [
					...fixture.state.events,
					{ type: "enemy-teleported", payload: { target: "zombie" } },
					{ type: "enemy-held", payload: { target: "zombie" } },
					{ type: "player-held", payload: { by: "venus-flytrap" } },
					{ type: "player-gazed", payload: { turns: 6 } },
				],
			},
		});
		const loaded = parseSaveFileContent(content);
		if (!loaded.ok) {
			throw new Error(`not loaded: ${JSON.stringify(loaded.error)}`);
		}
		expect(loaded.value.state.events.slice(-3)).toEqual([
			{ type: "monsters-held", payload: { count: 1 } },
			{ type: "player-held", payload: {} },
			{ type: "player-gazed", payload: { turns: 6, by: "medusa" } },
		]);
	});
});
