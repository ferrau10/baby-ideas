import { describe, expect, it } from "vitest";
import { checkHealth } from "../src/lib/health";

describe("checkHealth", () => {
  it("says not configured without running a query", async () => {
    let ran = false;
    const h = await checkHealth(false, async () => {
      ran = true;
      return { error: null };
    });
    expect(h).toEqual({ ok: false, database: "not_configured" });
    expect(ran).toBe(false);
  });

  it("says connected when the read works", async () => {
    expect(await checkHealth(true, async () => ({ error: null }))).toEqual({ ok: true, database: "connected" });
  });

  it("says no tables when the migration has not run", async () => {
    expect(await checkHealth(true, async () => ({ error: { code: "PGRST205" } }))).toEqual({
      ok: false,
      database: "no_tables",
    });
  });

  it("says unreachable on other errors and on throws, without leaking details", async () => {
    expect(await checkHealth(true, async () => ({ error: { code: "401" } }))).toEqual({ ok: false, database: "unreachable" });
    expect(
      await checkHealth(true, async () => {
        throw new Error("secret-key-abc");
      }),
    ).toEqual({ ok: false, database: "unreachable" });
  });
});
