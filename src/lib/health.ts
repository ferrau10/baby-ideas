export type Health =
  | { ok: true; database: "connected" }
  | { ok: false; database: "not_configured" | "no_tables" | "unreachable" };

type Query = () => PromiseLike<{ error: { code?: string } | null }>;

/** Turns the result of one tiny database read into a simple status. Never includes secrets or error text. */
export async function checkHealth(configured: boolean, query: Query): Promise<Health> {
  if (!configured) return { ok: false, database: "not_configured" };
  try {
    const { error } = await query();
    if (!error) return { ok: true, database: "connected" };
    // 42P01 (Postgres) and PGRST205 (PostgREST): the connection works but the migration has not been run.
    if (error.code === "42P01" || error.code === "PGRST205") return { ok: false, database: "no_tables" };
    return { ok: false, database: "unreachable" };
  } catch {
    return { ok: false, database: "unreachable" };
  }
}
