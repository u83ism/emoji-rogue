// Browser stand-in for cli-cursor: xterm.js shows the cursor through the
// escape sequences Ink already writes.
const doNothing = (): void => {};

export default { show: doNothing, hide: doNothing, toggle: doNothing };
