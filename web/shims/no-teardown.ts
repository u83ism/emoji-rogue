// Browser stand-in for signal-exit and patch-console: a page has no
// process exit to hook and no console Ink should take over.
export default (): (() => void) => () => {};
