// Browser stand-in for stack-utils, used by Ink's error overview. Stack
// traces are left as the browser prints them.
interface StackUtilsInstance {
	clean(stack: string): string;
	parseLine(line: string): null;
}

/* Ink calls `new StackUtils()`, and arrow functions can't be constructed */
const StackUtils = function StackUtils(): StackUtilsInstance {
	return { clean: (stack) => stack, parseLine: () => null };
} as unknown as (new () => StackUtilsInstance) & {
	nodeInternals: () => RegExp[];
};
StackUtils.nodeInternals = () => [];

export default StackUtils;
