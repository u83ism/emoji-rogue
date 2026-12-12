import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { HeldItem } from "../../game/state.ts";
import { JA_WORDING } from "../i18n/wording.ts";
import {
	CursorRow,
	formatItemLabel,
	HeldItemRowList,
} from "./heldItemRows.tsx";

const darts = (itemId: number, equipped: boolean): HeldItem => ({
	itemId,
	kind: "weapon",
	equipped,
	cursed: false,
	weaponKind: "dart",
	hitBonus: 0,
	damageBonus: 0,
	quantity: 9,
});

const frameOf = (node: React.ReactElement): string => {
	const view = render(node);
	const text = view.lastFrame() ?? "";
	view.unmount();
	return text;
};

describe("CursorRow", () => {
	it("marks the selected row", () => {
		expect(frameOf(<CursorRow text="矢" isSelected />)).toBe("» 矢");
		expect(frameOf(<CursorRow text="矢" isSelected={false} />)).toBe("  矢");
	});
});

describe("HeldItemRowList", () => {
	it("says which weapon the t key throws, and only that one", () => {
		const inventory = [darts(2, false), darts(3, false)];
		const state = {
			...buildArenaGameState(9, 3, 1),
			inventory,
			throwShortcutItemId: 3,
		};
		const frame = frameOf(
			<HeldItemRowList
				items={inventory}
				cursor={0}
				state={state}
				wording={JA_WORDING}
			/>,
		);
		const label = formatItemLabel(darts(3, false), state, JA_WORDING);
		expect(frame).toContain(`${label}(tで投げる)`);
		expect(frame.split("(tで投げる)").length).toBe(2);
	});

	it("drops the mark once the registered weapon is wielded", () => {
		const inventory = [darts(2, true)];
		const state = {
			...buildArenaGameState(9, 3, 1),
			inventory,
			throwShortcutItemId: 2,
		};
		expect(
			frameOf(
				<HeldItemRowList
					items={inventory}
					cursor={0}
					state={state}
					wording={JA_WORDING}
				/>,
			),
		).not.toContain("tで投げる");
	});
});
