import { Text } from "ink";
import { render } from "ink-testing-library";
import { describe, expect, it, vi } from "vitest";
import { buildDungeonGameState } from "../../game/initialState.ts";
import type { GameStatus } from "../../game/state.ts";
import type { Session } from "../session.ts";
import { type RunEndEffects, useRunEnd } from "./useRunEnd.ts";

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

const Probe = ({
	session,
	effects,
}: {
	readonly session: Session | undefined;
	readonly effects: RunEndEffects;
}) => {
	useRunEnd(session, effects);
	return <Text>probe</Text>;
};

describe("useRunEnd", () => {
	it("does nothing while the run is playing", () => {
		const effects = buildEffects();
		render(<Probe session={playing} effects={effects} />).unmount();
		expect(effects.saveGame).not.toHaveBeenCalled();
		expect(effects.saveRunToRanking).not.toHaveBeenCalled();
	});

	it("saves a suspended run as still playing, then leaves", () => {
		const effects = buildEffects();
		render(
			<Probe session={withStatus("suspended")} effects={effects} />,
		).unmount();
		expect(effects.saveGame).toHaveBeenCalledWith(playing);
		expect(effects.leave).toHaveBeenCalledOnce();
		expect(effects.saveRunToRanking).not.toHaveBeenCalled();
	});

	it("keeps a finished run's replay, ranks it and shows its end", () => {
		const effects = buildEffects();
		const dead = withStatus("dead");
		render(<Probe session={dead} effects={effects} />).unmount();
		expect(effects.saveReplay).toHaveBeenCalledWith(dead.replay);
		expect(effects.saveRunToRanking).toHaveBeenCalledWith(dead.state);
		expect(effects.showRunEnded).toHaveBeenCalledOnce();
	});

	it("leaves a quit run to the ranking already on its way", () => {
		const effects = buildEffects();
		render(
			<Probe session={withStatus("exited")} effects={effects} />,
		).unmount();
		expect(effects.saveRunToRanking).toHaveBeenCalledOnce();
		expect(effects.showRunEnded).not.toHaveBeenCalled();
	});
});
