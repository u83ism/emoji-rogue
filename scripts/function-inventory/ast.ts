// Minimal typed access to oxc-parser's ESTree nodes, for the function inventory.

export type AstNode = {
	readonly type: string;
	readonly start: number;
} & Readonly<Record<string, unknown>>;

export const isNode = (value: unknown): value is AstNode =>
	typeof value === "object" &&
	value !== null &&
	"type" in value &&
	typeof value.type === "string";
export const child = (node: AstNode, key: string): AstNode | undefined => {
	const value = node[key];
	return isNode(value) ? value : undefined;
};
export const nameOf = (node: AstNode | undefined): string | undefined =>
	node?.type === "Identifier" && typeof node.name === "string"
		? node.name
		: undefined;

/** Every node below `node` (including it), not descending into `stopAt` nodes other than `node` itself. */
export const walk = (
	node: unknown,
	visit: (current: AstNode) => void,
	stopAt: ReadonlySet<AstNode> = new Set(),
): void => {
	if (Array.isArray(node)) {
		for (const item of node) walk(item, visit, stopAt);
		return;
	}
	if (!isNode(node)) return;
	visit(node);
	for (const value of Object.values(node)) {
		if (isNode(value) && stopAt.has(value)) continue;
		walk(value, visit, stopAt);
	}
};

export const bindingNames = (pattern: unknown): string[] => {
	const names: string[] = [];
	walk(pattern, (current) => {
		const name = nameOf(current);
		if (name !== undefined) names.push(name);
	});
	return names;
};
