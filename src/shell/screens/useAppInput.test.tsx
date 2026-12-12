import { render } from "ink-testing-library";
import { describe, expect, it, vi } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { Session } from "../session.ts";
import { PLAYING_SCREEN, TITLE_SCREEN } from "./screenTypes.ts";
import { type AppInputHold, useAppInput } from "./useAppInput.ts";

const ENTER = "\r";
const LEFT = "\u001B[D";

const session: Session = {
	state: buildArenaGameState(9, 9, 1),
	replay: undefined,
};

/** A hold on the playing screen with nothing in the way, every hand-off a spy. */
const buildHold = (overrides: Partial<AppInputHold> = {}): AppInputHold => ({
	fits: true,
	reveal: { progress: 1, skip: vi.fn() },
	arrival: { frame: undefined, skip: vi.fn() },
	screen: PLAYING_SCREEN,
	session,
	stairsChoice: undefined,
	handleStairsChoiceKey: vi.fn(),
	inventory: {
		phase: { kind: "closed" },
		isOpen: false,
		open: vi.fn(),
		openThrowShortcut: vi.fn(),
		handleInput: vi.fn(),
	},
	performPlayerAction: vi.fn(),
	screenContext: {
		hasSave: false,
		hasReplay: false,
		lastPlayerName: undefined,
		defaultPlayerName: "ローグ",
		language: "ja",
		manualPageCount: 1,
		catalogPageCount: 1,
		licensePageCount: 1,
		gameEndPageCount: 1,
		catalogSectionStarts: [0],
	},
	setScreen: vi.fn(),
	performScreenEffect: vi.fn(),
	setShowFullWidthWarning: vi.fn(),
	...overrides,
});

const Probe = ({ hold }: { readonly hold: AppInputHold }) => {
	useAppInput(hold);
	return null;
};

/** Ink reads keys asynchronously; give the key a moment to land. */
const pressOn = async (hold: AppInputHold, key: string): Promise<void> => {
	const view = render(<Probe hold={hold} />);
	view.stdin.write(key);
	await new Promise((resolve) => setTimeout(resolve, 50));
	view.unmount();
};

describe("useAppInput", () => {
	it("takes no key while the terminal is too small", async () => {
		const hold = buildHold({ fits: false });
		await pressOn(hold, LEFT);
		expect(hold.performPlayerAction).not.toHaveBeenCalled();
	});

	it("cuts short a reveal or an arrival before anything else", async () => {
		const revealing = buildHold({ reveal: { progress: 0.5, skip: vi.fn() } });
		await pressOn(revealing, LEFT);
		expect(revealing.reveal.skip).toHaveBeenCalledOnce();
		expect(revealing.performPlayerAction).not.toHaveBeenCalled();
		const arriving = buildHold({
			arrival: { frame: { kind: "name", opacity: 1 }, skip: vi.fn() },
		});
		await pressOn(arriving, LEFT);
		expect(arriving.arrival.skip).toHaveBeenCalledOnce();
		expect(arriving.performPlayerAction).not.toHaveBeenCalled();
	});

	it("gives the open staircase prompt every key", async () => {
		const hold = buildHold({
			stairsChoice: { options: ["descend", "stay"], cursor: 0 },
		});
		await pressOn(hold, ENTER);
		expect(hold.handleStairsChoiceKey).toHaveBeenCalledWith({
			direction: undefined,
			isReturn: true,
			isEscape: false,
		});
		expect(hold.performPlayerAction).not.toHaveBeenCalled();
	});

	it("opens the inventory on i, and plays what the open inventory returns", async () => {
		const closed = buildHold();
		await pressOn(closed, "i");
		expect(closed.inventory.open).toHaveBeenCalledOnce();
		const open = buildHold({
			inventory: {
				phase: { kind: "closed" },
				isOpen: true,
				open: vi.fn(),
				openThrowShortcut: vi.fn(),
				handleInput: () => ({ type: "search" }),
			},
		});
		await pressOn(open, "x");
		expect(open.performPlayerAction).toHaveBeenCalledWith({ type: "search" });
	});

	it("opens the throw shortcut on t", async () => {
		const hold = buildHold();
		await pressOn(hold, "t");
		expect(hold.inventory.openThrowShortcut).toHaveBeenCalledOnce();
		expect(hold.performPlayerAction).not.toHaveBeenCalled();
	});

	it("moves between screens on a screen key", async () => {
		const hold = buildHold({ screen: TITLE_SCREEN, session: undefined });
		await pressOn(hold, ENTER);
		expect(hold.setScreen).toHaveBeenCalled();
		expect(hold.performPlayerAction).not.toHaveBeenCalled();
	});

	it("plays any other key as an action, or warns of full-width input", async () => {
		const hold = buildHold();
		await pressOn(hold, LEFT);
		expect(hold.performPlayerAction).toHaveBeenCalledWith(
			expect.objectContaining({ type: "move" }),
		);
		const fullWidth = buildHold();
		await pressOn(fullWidth, "ｈ");
		expect(fullWidth.setShowFullWidthWarning).toHaveBeenCalledWith(true);
		expect(fullWidth.performPlayerAction).not.toHaveBeenCalled();
	});
});
