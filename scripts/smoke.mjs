// A quick check of a running copy of the app (your Vercel address, or http://localhost:3000).
//   node scripts/smoke.mjs https://your-app.vercel.app
// It signs nothing and changes nothing: it only reads public pages and checks that private ones stay private.
// Optional: add  --secret <text>  to prove that text (for example your service role key) appears nowhere.
const args = process.argv.slice(2);
const base = (args.find((a) => /^https?:\/\//.test(a)) ?? "http://localhost:3000").replace(/\/$/, "");
const secretIndex = args.indexOf("--secret");
const secret = secretIndex >= 0 ? args[secretIndex + 1] : "";

let failed = 0;
const check = (name, ok, extra = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${extra ? " - " + extra : ""}`);
};
const get = async (path, init) => {
  const res = await fetch(base + path, { redirect: "manual", ...init });
  return { res, text: await res.text() };
};

const health = await get("/api/health");
check("database connected (/api/health)", health.res.status === 200 && health.text.includes('"connected"'), health.text.trim().slice(0, 80));

for (const page of ["/", "/start", "/skills", "/share", "/settings"]) {
  const { res, text } = await get(page);
  check(`${page} opens`, res.status === 200 && text.includes("<html"));
  check(`${page} shows no secret`, !/service_role|SUPABASE_SERVICE|eyJ[A-Za-z0-9_-]{20,}\./.test(text) && (!secret || !text.includes(secret)));
}

const manifest = await get("/manifest.webmanifest");
check("manifest", manifest.res.status === 200 && manifest.text.includes('"standalone"'));
const sw = await get("/sw.js");
check("service worker", sw.res.status === 200 && sw.text.includes("baby-ideas-shell"));
const icon = await get("/icons/icon-192.png");
check("app icon", icon.res.status === 200);

const baby = await get("/api/baby");
check("no baby without the private cookie", baby.res.status === 200 && baby.text.includes('"baby":null'));
for (const path of ["/api/skills", "/api/feedback", "/api/share", "/api/restore"]) {
  const r = await get(path);
  check(`${path} refuses without the cookie`, r.res.status === 401 || r.res.status === 503, String(r.res.status));
}
const bad = await get("/j/this-is-not-a-real-link");
check("a wrong partner link shows nothing private", bad.res.status === 200 && /not active|not connected|could not open/.test(bad.text));
check("partner pages are not indexed", /noindex/.test(bad.text));
check("security headers", health.res.headers.get("x-content-type-options") === "nosniff" && health.res.headers.get("x-frame-options") === "DENY");
check("api answers are never cached", (baby.res.headers.get("cache-control") ?? "").includes("no-store"));

if (secret) {
  const all = [health, manifest, sw, baby, bad].map((r) => r.text).join("\n");
  check("the secret you gave appears nowhere", !all.includes(secret));
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
