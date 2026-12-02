// Browser stand-in for node:events — the subset Ink uses. Ink calls
// `new EventEmitter()`, so this is a constructor function: `new` on a
// function that returns an object yields that object, which keeps it a
// plain closure rather than a class (.claude/rules/functional-style.md).

type Listener = (...args: unknown[]) => void;

export interface BrowserEventEmitter {
	on(event: string, listener: Listener): BrowserEventEmitter;
	addListener(event: string, listener: Listener): BrowserEventEmitter;
	off(event: string, listener: Listener): BrowserEventEmitter;
	removeListener(event: string, listener: Listener): BrowserEventEmitter;
	once(event: string, listener: Listener): BrowserEventEmitter;
	emit(event: string, ...args: unknown[]): boolean;
	listenerCount(event: string): number;
	setMaxListeners(count: number): BrowserEventEmitter;
}

export const createEventEmitter = (): BrowserEventEmitter => {
	const listeners = new Map<string, Listener[]>();
	const emitter: BrowserEventEmitter = {
		on: (event, listener) => {
			listeners.set(event, [...(listeners.get(event) ?? []), listener]);
			return emitter;
		},
		addListener: (event, listener) => emitter.on(event, listener),
		off: (event, listener) => {
			listeners.set(
				event,
				(listeners.get(event) ?? []).filter((item) => item !== listener),
			);
			return emitter;
		},
		removeListener: (event, listener) => emitter.off(event, listener),
		once: (event, listener) => {
			const wrapped: Listener = (...args) => {
				emitter.off(event, wrapped);
				listener(...args);
			};
			return emitter.on(event, wrapped);
		},
		emit: (event, ...args) => {
			const current = listeners.get(event) ?? [];
			for (const listener of current) {
				listener(...args);
			}
			return current.length > 0;
		},
		listenerCount: (event) => (listeners.get(event) ?? []).length,
		setMaxListeners: () => emitter,
	};
	return emitter;
};

/* Ink calls `new EventEmitter()`, and arrow functions can't be constructed */
export const EventEmitter = function EventEmitter(): BrowserEventEmitter {
	return createEventEmitter();
} as unknown as new () => BrowserEventEmitter;

export default EventEmitter;
