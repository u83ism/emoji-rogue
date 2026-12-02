// Browser stand-in for node:fs — Ink's error overview reads source files to
// show an excerpt; in the browser there are none to read.
export const existsSync = (): boolean => false;
export const readFileSync = (): string => "";

export default { existsSync, readFileSync };
