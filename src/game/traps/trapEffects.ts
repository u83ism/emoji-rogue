import { createRng } from "../../rng.ts";
import {
	BEAR_TRAP_STUCK_TURNS,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../balance.ts";
import { isStrengthSustained, resolvePoisonDrain } from "../combat/strength.ts";
import { deriveStateWithEvents, type TrapKind } from "../events.ts";
import { deriveDescentState } from "../floor/transitions.ts";
import { resolveArmorRust } from "../items/equipment/armorRust.ts";
import type { GameState, Item } from "../state.ts";
import { deriveRandomTeleportState } from "../teleport.ts";

/** How many different sensations a mysterious trap can give (original Rogue's T_MYST: \`rnd(11)\`). */
const MYSTERY_VARIANTS = 11;

/** An arrow that missed: one plain arrow left on the player's tile — unless something already lies there (original Rogue's fall() finding no spot). */
const deriveMissedArrowDropState = (state: GameState): GameState => {
	if (
		state.items.some(
			(item) => item.x === state.player.x && item.y === state.player.y,
		)
	) {
		return state;
	}
	const arrow: Item = {
		...state.player,
		kind: "weapon",
		identity: {
			itemId: state.nextItemId,
			weaponKind: "arrow",
			cursed: false,
			hitBonus: 0,
			damageBonus: 0,
			quantity: 1,
		},
	};
	return {
		...state,
		items: [...state.items, arrow],
		nextItemId: state.nextItemId + 1,
	};
};

/**
 * What a trap kind does once sprung, beyond the HP a dart or arrow costs
 * (rollTrapDamage) — applied only while still "playing". A lookup table
 * rather than an if-chain (functional-style.md).
 */
/** A dart that hit: its poison may drain a point of strength (resolvePoisonDrain). */
const deriveDartPoisonState = (state: GameState): GameState => {
	const drain = resolvePoisonDrain(
		state.playerStrength,
		state.playerLevel,
		state.rng,
		isStrengthSustained(state.inventory),
	);
	const drained = {
		...state,
		playerStrength: drain.playerStrength,
		rng: drain.rng,
	};
	return drain.strengthLost > 0
		? deriveStateWithEvents(drained, [
				{
					type: "player-strength-drained",
					payload: { strengthLost: drain.strengthLost },
				},
			])
		: drained;
};

export const TRAP_SIDE_EFFECTS: Readonly<
	Partial<Record<TrapKind, (state: GameState, damage: number) => GameState>>
> = {
	trapdoor: (state) => deriveDescentState(state),
	teleport: (state) => deriveRandomTeleportState(state, "teleport-trap"),
	/* original Rogue's no_move: moving is what fails, everything else still works */
	bear: (state) => ({
		...state,
		stuckTurnsRemaining: state.stuckTurnsRemaining + BEAR_TRAP_STUCK_TURNS,
	}),
	"sleeping-gas": (state) => ({
		...state,
		frozen: false,
		paralyzedTurnsRemaining:
			state.paralyzedTurnsRemaining + SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
		/* falling asleep takes the run flag away (original Rogue's be_trapped()) */
		playerRunFlag: false,
	}),
	rust: (state) => {
		const rust = resolveArmorRust(state.inventory);
		return rust.event === undefined
			? state
			: deriveStateWithEvents({ ...state, inventory: rust.inventory }, [
					rust.event,
				]);
	},
	/* a dart that hit is poisoned: it may cost a point of strength */
	dart: (state, damage) => (damage > 0 ? deriveDartPoisonState(state) : state),
	arrow: (state, damage) =>
		damage > 0 ? state : deriveMissedArrowDropState(state),
	mysterious: (state) => {
		const rng = createRng(1).setState(state.rng);
		const variant = rng.getUniformInt(0, MYSTERY_VARIANTS - 1);
		return deriveStateWithEvents({ ...state, rng: rng.getState() }, [
			{ type: "trap-mystery", payload: { variant } },
		]);
	},
};
