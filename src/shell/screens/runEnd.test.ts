import { describe, expect, it, vi } from "vitest";
import { buildDungeonGameState } from "../../game/initialState.ts";
import type { GameStatus } from "../../game/state.ts";
import type { Session } from "../session.ts";
import { performRunEnd, type RunEndEffects } from "./runEnd.ts";

const playing: Session = {
	state: buildDungeonGameState(80, 24, 42),
	replay: { width: 80, height: 24, seed: 42, actions: [] },
};

const withStatus = (status: GameStatus): Session => ({
	...playing,
	state: { ...playing.state, status },
});

const buildEffects = () => ({
	saveGame: vi.fn<RunEndEffects["saveGame"]>(),
	leave: vi.fn<RunEndEffects["leave"]>(),
	saveReplay: vi.fn<RunEndEffects["saveReplay"]>(),
	saveRunToRanking: vi.fn<RunEndEffects["saveRunToRanking"]>(),
	showRunEnded: vi.fn<RunEndEffects["showRunEnded"]>(),
});

describe("performRunEnd", () => {
	it("does nothing for a run still playing", () => {
		const effects = buildEffects();
		performRunEnd(playing, effects);
		expect(effects.saveGame).not.toHaveBeenCalled();
		expect(effects.saveRunToRanking).not.toHaveBeenCalled();
	});

	it("saves a suspended run as still playing, then leaves", () => {
		const effects = buildEffects();
		performRunEnd(withStatus("suspended"), effects);
		expect(effects.saveGame).toHaveBeenCalledWith(playing);
		expect(effects.leave).toHaveBeenCalledOnce();
		expect(effects.saveRunToRanking).not.toHaveBeenCalled();
	});

	it("keeps a finished run's replay, ranks it and shows its end", () => {
		const effects = buildEffects();
		const dead = withStatus("dead");
		performRunEnd(dead, effects);
		expect(effects.saveReplay).toHaveBeenCalledWith(dead.replay);
		expect(effects.saveRunToRanking).toHaveBeenCalledWith(dead.state);
		expect(effects.showRunEnded).toHaveBeenCalledOnce();
	});

	it("leaves a quit run to the ranking already on its way", () => {
		const effects = buildEffects();
		performRunEnd(withStatus("exited"), effects);
		expect(effects.saveRunToRanking).toHaveBeenCalledOnce();
		expect(effects.showRunEnded).not.toHaveBeenCalled();
	});
});
