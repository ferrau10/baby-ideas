import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const doc = readFileSync("docs/DEPLOY.md", "utf8");

describe("deploy guide", () => {
  it("points only at files that exist", () => {
    const paths = [...doc.matchAll(/`((?:supabase|scripts|docs)\/[\w./-]+)`/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(4);
    for (const p of paths) expect(existsSync(p), p).toBe(true);
  });

  it("names exactly the settings in .env.example", () => {
    const names = readFileSync(".env.example", "utf8")
      .split("\n")
      .filter((l) => /^[A-Z_]+=/.test(l))
      .map((l) => l.split("=")[0]);
    expect(names.length).toBe(4);
    for (const n of names) expect(doc).toContain(n);
  });

  it("never asks for a service that is not in the plan", () => {
    expect(doc).not.toMatch(/sentry|analytics|posthog|mixpanel|stripe|twilio|sendgrid|resend|google|facebook/i);
  });
});
