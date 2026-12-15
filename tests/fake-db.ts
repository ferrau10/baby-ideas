// A tiny stand-in for the database client that records what was asked.
export function fakeDb(handlers: Record<string, (op: string, args: unknown[]) => unknown>) {
  const calls: string[] = [];
  const db = {
    from(table: string) {
      const chain: Record<string, unknown> = {};
      const ops: string[] = [];
      const done = () => handlers[table]?.(ops.join("."), []) ?? { data: null, error: null };
      const proxy: unknown = new Proxy(chain, {
        get(_t, prop: string) {
          if (prop === "then") return (res: (v: unknown) => void) => res(done());
          return (...args: unknown[]) => {
            ops.push(prop + ":" + JSON.stringify(args));
            calls.push(table + "." + prop + ":" + JSON.stringify(args));
            if (prop === "maybeSingle") return Promise.resolve(done());
            return proxy;
          };
        },
      });
      return proxy;
    },
  };
  return { db: db as never, calls };
}

