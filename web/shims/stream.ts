// Browser stand-in for node:stream. Ink only checks `instanceof Stream` to
// tell a bare stdout from an options object; nothing here is a Stream.
/* used with instanceof, which needs a constructor */
export const Stream = function Stream(): void {} as unknown as new () => object;

export default { Stream };
