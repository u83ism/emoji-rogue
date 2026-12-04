/**
 * Shared helpers for index access under `noUncheckedIndexedAccess`.
 *
 * These exist for the "the index is provably in range, but the type system
 * cannot see it" case; the throw marks an invariant violation (a caller bug),
 * not an expected failure.
 */

/** The element at `index`, throwing if it is out of range. */
export const at = <T>(values: readonly T[], index: number): T => {
	const value = values[index];
	if (value === undefined) {
		throw new Error(`index ${index} out of range (length ${values.length})`);
	}
	return value;
};
