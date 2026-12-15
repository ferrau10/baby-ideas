import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else out.push(p);
  }
  return out;
}
const read = (p: string) => readFileSync(p, "utf8");
const source = files("src").filter((f) => /\.(ts|tsx)$/.test(f));
const clientFiles = source.filter((f) => /^\s*["']use client["']/.test(read(f)));

describe("no secrets reach the browser", () => {
  it("only the server-only Supabase helper knows the service role key", () => {
    const users = source.filter((f) => read(f).includes("SUPABASE_SERVICE_ROLE_KEY"));
    expect(users).toEqual([join("src", "lib", "supabase-server.ts")]);
    expect(read("src/lib/supabase-server.ts")).toContain('import "server-only"');
  });

  it("never puts a secret name behind NEXT_PUBLIC_", () => {
    for (const f of [...source, ...files("scripts"), ".env.example", "next.config.ts"]) {
      expect(read(f), f).not.toMatch(/NEXT_PUBLIC_\w*(SERVICE|ROLE|SECRET|PRIVATE)/i);
    }
  });

  it("keeps browser code away from server code, the database and cookies", () => {
    expect(clientFiles.length).toBeGreaterThan(10);
    const server = /from ["'](server-only|next\/headers|@supabase\/supabase-js|@\/lib\/(supabase-server|family|secrets|[\w-]+-db)|\.\.?\/(supabase-server|family|secrets|[\w-]+-db))["']/;
    for (const f of clientFiles) expect(read(f), f).not.toMatch(server);
  });

  it("browser code only talks to the app's own /api, never straight to the database", () => {
    for (const f of clientFiles) {
      const code = read(f);
      // The optional Feedback button is the one exception: it posts to the address in NEXT_PUBLIC_DT_FEEDBACK_URL.
      if (f.endsWith("feedback-button.tsx")) {
        expect(code, f).not.toMatch(/supabase\.co|createClient/);
        expect([...code.matchAll(/process\.env\.\w+/g)].map((m) => m[0])).toEqual(["process.env.NEXT_PUBLIC_DT_FEEDBACK_URL"]);
        continue;
      }
      expect(code, f).not.toMatch(/supabase\.co|createClient|process\.env\.(?!NODE_ENV)/);
      for (const m of code.matchAll(/fetch\(\s*[`"']([^`"']+)/g)) expect(m[1], f).toMatch(/^\/api\//);
    }
  });

  it("never sends the stored hash or the owner secret out, except to the owner's own settings screen", () => {
    const routes = files(join("src", "app", "api")).filter((f) => f.endsWith("route.ts"));
    for (const f of routes) expect(read(f), f).not.toContain("owner_secret_hash");
    const sendsOwnerSecret = routes.filter((f) => /currentOwnerSecret/.test(read(f)));
    expect(sendsOwnerSecret).toEqual([join("src", "app", "api", "restore", "route.ts")]);
  });

  it("logs no secrets", () => {
    for (const f of source) {
      for (const line of read(f).split("\n").filter((l) => /console\.(log|error|warn|info|debug)/.test(l))) {
        expect(line, f).not.toMatch(/secret|cookie|key|token|hash|password/i);
      }
    }
  });

  it("has no real key in the repository", () => {
    for (const f of [...source, ...files("tests"), ...files("scripts"), ...files("docs"), "README.md", ".env.example", ...files("supabase")]) {
      if (f.endsWith("secrets.test.ts")) continue;
      expect(read(f), f).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}|sb_secret_|sbp_[a-z0-9]{20,}|service_role\s*[:=]\s*["'][^"']{20,}/);
    }
    for (const line of read(".env.example").split("\n").filter((l) => /^[A-Z_]+=/.test(l))) expect(line).toMatch(/=$/);
  });

  it("keeps cookies private", () => {
    const code = read("src/lib/family.ts");
    expect(code).toMatch(/httpOnly: true/);
    expect(code).toMatch(/secure: process\.env\.NODE_ENV === "production"/);
    expect(code).toMatch(/sameSite: "lax"/);
  });
});
