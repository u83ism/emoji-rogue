// Browser stand-in for terminal-size: Ink only falls back to it when the
// stdout reports no size, and the browser stdout always does.
export default (): { columns: number; rows: number } => ({
	columns: 80,
	rows: 24,
});
