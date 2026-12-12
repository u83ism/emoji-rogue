import { Text } from "ink";
import { render } from "ink-testing-library";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import type { Session } from "../../session.ts";
import { RunView } from "./runView.tsx";

const session = { state: buildArenaGameState(9, 3, 1), replay: undefined };

const renderRun = (shown: Session | undefined, mapOverlay: ReactNode): string =>
	render(
		<RunView
			screen={{ kind: "playing" }}
			session={shown}
			inventory={{ phase: { kind: "closed" } }}
			showFullWidthWarning={false}
			restInterrupted={false}
			stairsChoice={undefined}
			arrivalFrame={undefined}
			terminalProfile="standard"
			wording={JA_WORDING}
			mapOverlay={mapOverlay}
		/>,
	).lastFrame() ?? "";

describe("RunView", () => {
	it("draws the run with its status bar", () => {
		expect(renderRun(session, undefined)).toContain("💓");
	});

	it("puts what takes the map's place under the status bar", () => {
		const frame = renderRun(session, <Text>overlay</Text>);
		expect(frame).toContain("overlay");
		expect(frame).toContain("💓");
	});

	it("draws nothing before a run is set up", () => {
		expect(renderRun(undefined, undefined).trim()).toBe("");
	});
});
