import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { MapRow } from "./MapRow.tsx";

describe("MapRow", () => {
	it("draws its runs side by side, in order", () => {
		const view = render(
			<MapRow
				runs={[
					{ text: "🧱🧱", fg: "gray" },
					{ text: "🙂" },
					{ text: "⬛", bg: "black" },
				]}
			/>,
		);
		expect(view.lastFrame()).toContain("🧱🧱🙂⬛");
		view.unmount();
	});

	it("draws an empty row as nothing", () => {
		const view = render(<MapRow runs={[]} />);
		expect(view.lastFrame()).toBe("");
		view.unmount();
	});
});
