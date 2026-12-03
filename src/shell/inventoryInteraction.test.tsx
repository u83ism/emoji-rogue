import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import type { HeldItem } from "../game/state.ts";
import {
	type InventoryInteraction,
	useInventoryInteraction,
} from "./inventoryInteraction.ts";

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const arrows: HeldItem = {
	itemId: 2,
	kind: "weapon",
	weaponKind: "arrow",
	cursed: false,
	hitBonus: 0,
	damageBonus: 0,
	quantity: 20,
	equipped: false,
};
const inventory = [potion, arrows];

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
	it("opens and closes", async () => {
		const hook = mountHook();
		expect(hook.current().isOpen).toBe(false);
		hook.current().open();
		await settle();
		expect(hook.current().isOpen).toBe(true);
		hook.current().close();
		await settle();
		expect(hook.current().isOpen).toBe(false);
		hook.unmount();
	});

	it("selects a row by its letter, then drops it with d", async () => {
		const hook = mountHook();
		hook.current().open();
		expect(hook.current().handleInput("a", false, inventory, undefined)).toBe(
			undefined,
		);
		await settle();
		expect(hook.current().selectedItem).toBe(potion);
		expect(
			hook.current().handleInput("d", false, inventory, undefined),
		).toEqual({ type: "drop-item", payload: { itemId: 1 } });
		await settle();
		expect(hook.current().isOpen).toBe(false);
		hook.unmount();
	});

	it("asks a direction before throwing a weapon", async () => {
		const hook = mountHook();
		hook.current().open();
		hook.current().handleInput("b", false, inventory, undefined);
		await settle();
		hook.current().handleInput("t", false, inventory, undefined);
		await settle();
		expect(hook.current().pendingDirectionFor).toBe(arrows);
		expect(hook.current().handleInput("", false, inventory, "east")).toEqual({
			type: "throw-item",
			payload: { itemId: 2, direction: "east" },
		});
		hook.unmount();
	});

	it("closes on Escape from a selection", async () => {
		const hook = mountHook();
		hook.current().open();
		hook.current().handleInput("a", false, inventory, undefined);
		await settle();
		hook.current().handleInput("", true, inventory, undefined);
		await settle();
		expect(hook.current().isOpen).toBe(false);
		expect(hook.current().selectedItem).toBeUndefined();
		hook.unmount();
	});
});
