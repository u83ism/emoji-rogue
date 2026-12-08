import { Text } from "ink";
import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildDungeonGameState } from "../game/initialState.ts";
import type { GameState } from "../game/state.ts";
import { pickFloorDecoration } from "./floorArrival.ts";
import {
	type FloorArrival,
	FloorArrivalOverlay,
	useFloorArrival,
} from "./floorArrivalView.tsx";
import { JA_WORDING } from "./i18n/wording.ts";

const state: GameState = { ...buildDungeonGameState(80, 24, 42), floor: 5 };

const renderOverlay = (
	frame: Parameters<typeof FloorArrivalOverlay>[0]["frame"],
): string =>
	render(
		<FloorArrivalOverlay
			wording={JA_WORDING}
			frame={frame}
			state={state}
			mapWidth={80}
			mapHeight={24}
			terminalProfile="standard"
		/>,
	).lastFrame() ?? "";

describe("FloorArrivalOverlay", () => {
	it("frames the floor's name, with the run's emoji for this floor either side", () => {
		const frame = renderOverlay({ kind: "name", opacity: 1 });
		const decoration = pickFloorDecoration(state.seed, state.floor);
		expect(frame).toContain(`${decoration}   地 下 ５ 階   ${decoration}`);
		expect(frame).toContain("╔");
	});

	it("keeps the emoji's place blank while the name is still dim", () => {
		const frame = renderOverlay({ kind: "name", opacity: 0.2 });
		expect(frame).toContain("     地 下 ５ 階     ");
		expect(frame).not.toContain(pickFloorDecoration(state.seed, state.floor));
	});

	it("draws the map coming in once the name has gone", () => {
		const frame = renderOverlay({ kind: "map", progress: 0.99 });
		expect(frame).not.toContain("地 下");
		expect(frame).toContain("🧑");
	});
});

/** Shows the hook's frame and hands its skip out to the test. */
const Probe = ({
	shown,
	onArrival,
}: {
	readonly shown: GameState | undefined;
	readonly onArrival: (arrival: FloorArrival) => void;
}) => {
	const arrival = useFloorArrival(shown);
	onArrival(arrival);
	return <Text>{arrival.frame?.kind ?? "none"}</Text>;
};

describe("useFloorArrival", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("plays as a run comes on screen, and is over after its time", async () => {
		vi.useFakeTimers();
		const view = render(<Probe shown={state} onArrival={() => {}} />);
		expect(view.lastFrame()).toBe("name");
		await vi.advanceTimersByTimeAsync(1500);
		expect(view.lastFrame()).toBe("map");
		await vi.advanceTimersByTimeAsync(1000);
		expect(view.lastFrame()).toBe("none");
		view.unmount();
	});

	it("plays again on another floor, and stops at once when skipped", async () => {
		vi.useFakeTimers();
		let latest: FloorArrival | undefined;
		const keep = (arrival: FloorArrival): void => {
			latest = arrival;
		};
		const view = render(<Probe shown={state} onArrival={keep} />);
		await vi.advanceTimersByTimeAsync(3000);
		expect(view.lastFrame()).toBe("none");
		view.rerender(<Probe shown={{ ...state, floor: 6 }} onArrival={keep} />);
		expect(view.lastFrame()).toBe("name");
		latest?.skip();
		await vi.advanceTimersByTimeAsync(30);
		expect(view.lastFrame()).toBe("none");
		view.unmount();
	});

	it("plays nothing with no run on screen", () => {
		const view = render(<Probe shown={undefined} onArrival={() => {}} />);
		expect(view.lastFrame()).toBe("none");
		view.unmount();
	});
});
