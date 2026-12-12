import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import type { HeldItem } from "../../game/state.ts";
import {
	type InventoryInteraction,
	useInventoryInteraction,
} from "./inventoryInteraction.ts";
import type { InventoryKeypress } from "./inventoryPhase.ts";

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
/* the potion's kind is known, so its verbs are use and drop alone */
const pack = {
	inventory: [potion],
	identifiedItemKinds: [potion.kind],
	itemNicknames: [],
	throwShortcutItemId: undefined,
};

const ENTER: InventoryKeypress = {
	input: "\r",
	isReturn: true,
	isEscape: false,
	isErase: false,
	direction: undefined,
};
const SOUTH: InventoryKeypress = {
	input: "j",
	isReturn: false,
	isEscape: false,
	isErase: false,
	direction: "south",
};

/** Mounts the hook in a throwaway component and hands back its latest value. */
const mountHook = () => {
	const latest: { current?: InventoryInteraction } = {};
	const Probe = (): null => {
		latest.current = useInventoryInteraction();
		return null;
	};
	const view = render(<Probe />);
	const current = (): InventoryInteraction => {
		if (latest.current === undefined) {
			throw new Error("unreachable: the probe has rendered");
		}
		return latest.current;
	};
	return { current, unmount: view.unmount };
};

/** State updates land on the next render; give it a moment. */
const settle = (): Promise<void> =>
	new Promise((resolve) => setTimeout(resolve, 20));

describe("useInventoryInteraction", () => {
	it("opens the `t` key's list when no weapon is registered", async () => {
		const hook = mountHook();
		hook.current().openThrowShortcut(pack);
		await settle();
		expect(hook.current().phase).toEqual({ kind: "throwables", cursor: 0 });
		hook.unmount();
	});

	it("opens on the first row", async () => {
		const hook = mountHook();
		expect(hook.current().isOpen).toBe(false);
		hook.current().open();
		await settle();
		expect(hook.current().isOpen).toBe(true);
		expect(hook.current().phase).toEqual({ kind: "list", cursor: 0 });
		hook.unmount();
	});

	it("keeps each keypress's phase and hands back the action that closes it", async () => {
		const hook = mountHook();
		hook.current().open();
		await settle();
		expect(hook.current().handleInput(ENTER, pack)).toBeUndefined();
		await settle();
		expect(hook.current().phase.kind).toBe("verbs");
		hook.current().handleInput(SOUTH, pack);
		await settle();
		expect(hook.current().handleInput(ENTER, pack)).toEqual({
			type: "drop-item",
			payload: { itemId: 1 },
		});
		await settle();
		expect(hook.current().isOpen).toBe(false);
		hook.unmount();
	});
});
