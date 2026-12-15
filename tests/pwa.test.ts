import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import manifest from "../src/app/manifest";
import { installHint, isIosDevice } from "../src/lib/install-hint";

function pngSize(path: string): [number, number] {
  const b = readFileSync(path);
  expect(b.subarray(1, 4).toString()).toBe("PNG");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe("web manifest", () => {
  const m = manifest();

  it("opens like an app from the home screen", () => {
    expect(m.name).toBe("Baby ideas");
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    expect(m.background_color).toBeTruthy();
    expect(m.theme_color).toBeTruthy();
  });

  it("has real icons at 192 and 512, plus a maskable one", () => {
    const icons = m.icons ?? [];
    for (const size of [192, 512]) {
      const icon = icons.find((i) => i.sizes === `${size}x${size}` && i.purpose === "any");
      expect(icon, `${size}`).toBeDefined();
      expect(existsSync("public" + icon!.src)).toBe(true);
      expect(pngSize("public" + icon!.src)).toEqual([size, size]);
    }
    expect(icons.some((i) => i.purpose === "maskable" && i.sizes === "512x512")).toBe(true);
  });
});

describe("app icon", () => {
  it("uses brand/icon.svg as the favicon, and makes the home-screen icon from it", () => {
    expect(readFileSync("src/app/icon.svg", "utf8")).toBe(readFileSync("brand/icon.svg", "utf8"));
    expect(pngSize("src/app/apple-icon.png")).toEqual([180, 180]);
  });
  it("ships no default framework icon", () => {
    expect(existsSync("src/app/favicon.ico")).toBe(false);
    expect(existsSync("public/favicon.ico")).toBe(false);
  });
});

describe("service worker", () => {
  type Handler = (e: unknown) => void;
  function load() {
    const listeners: Record<string, Handler> = {};
    const network: string[] = [];
    const cached = new Map<string, Response>();
    const cache = {
      match: async (r: string | { url: string }) => cached.get(typeof r === "string" ? r : new URL(r.url).pathname),
      put: async (r: string | { url: string }, res: Response) => void cached.set(typeof r === "string" ? r : new URL(r.url).pathname, res),
      add: async () => undefined,
      addAll: async () => undefined,
      keys: async () => [],
    };
    const self = { location: { origin: "https://app.test" }, addEventListener: (t: string, h: Handler) => (listeners[t] = h), skipWaiting: () => undefined, clients: { claim: () => undefined } };
    vm.runInNewContext(readFileSync("public/sw.js", "utf8"), {
      self,
      URL,
      Response,
      Set,
      Promise,
      console,
      caches: { open: async () => cache, keys: async () => [], delete: async () => true },
      fetch: async (r: string | { url: string }) => {
        network.push(typeof r === "string" ? r : new URL(r.url).pathname);
        return new Response("from network", { status: 200 });
      },
    });
    const handles = (url: string, init: { method?: string; mode?: string } = {}) => {
      let responded = false;
      listeners.fetch({
        request: { method: init.method ?? "GET", url: "https://app.test" + url, mode: init.mode ?? "same-origin" },
        respondWith: () => (responded = true),
      });
      return responded;
    };
    return { handles, network, cached };
  }

  it("keeps only the app shell: screens, scripts, drawings and icons", () => {
    const { handles } = load();
    expect(handles("/", { mode: "navigate" })).toBe(true);
    expect(handles("/skills", { mode: "navigate" })).toBe(true);
    expect(handles("/_next/static/chunks/app.js")).toBe(true);
    expect(handles("/illustrations/peekaboo-cloth-1.svg")).toBe(true);
    expect(handles("/icons/icon-192.png")).toBe(true);
  });

  it("never touches data, private links or anything that is not a plain GET", () => {
    const { handles } = load();
    expect(handles("/api/skills")).toBe(false);
    expect(handles("/api/baby")).toBe(false);
    expect(handles("/api/share")).toBe(false);
    expect(handles("/api/restore", { method: "POST" })).toBe(false);
    expect(handles("/api/skills", { method: "POST" })).toBe(false);
    expect(handles("/j/some-private-secret", { mode: "navigate" })).toBe(true); // answered by the network only (below)
    expect(handles("/restore", { mode: "navigate" })).toBe(true); // network only (below)
    expect(handles("/skills?_rsc=abc")).toBe(false);
    expect(handles("/idea/peekaboo-cloth")).toBe(false); // RSC data for a screen
  });

  it("sends private pages to the network and never caches them", async () => {
    const { handles, cached } = load();
    handles("/j/some-private-secret", { mode: "navigate" });
    handles("/restore", { mode: "navigate" });
    await new Promise((r) => setTimeout(r, 0));
    expect([...cached.keys()].some((k) => k.startsWith("/j/") || k.startsWith("/restore") || k.startsWith("/api"))).toBe(false);
  });

  it("does not answer other websites' requests", () => {
    const { handles } = load();
    expect(handles("/", { mode: "navigate" })).toBe(true);
    const listeners: Record<string, Handler> = {};
    vm.runInNewContext(readFileSync("public/sw.js", "utf8"), {
      self: { location: { origin: "https://app.test" }, addEventListener: (t: string, h: Handler) => (listeners[t] = h) },
      URL,
      Response,
      Set,
      caches: {},
      fetch: async () => new Response(""),
    });
    let responded = false;
    listeners.fetch({ request: { method: "GET", url: "https://other.test/_next/static/x.js", mode: "same-origin" }, respondWith: () => (responded = true) });
    expect(responded).toBe(false);
  });
});

describe("home-screen hint", () => {
  const base = { installed: false, dismissed: false, isIos: false, canPrompt: false };

  it("offers the browser's button when it has one", () => {
    expect(installHint({ ...base, canPrompt: true })).toBe("prompt");
  });
  it("shows the Share steps on iPhone", () => {
    expect(installHint({ ...base, isIos: true })).toBe("ios");
  });
  it("stays quiet when installed, dismissed, or not possible", () => {
    expect(installHint({ ...base, canPrompt: true, installed: true })).toBe("none");
    expect(installHint({ ...base, isIos: true, dismissed: true })).toBe("none");
    expect(installHint(base)).toBe("none");
  });
  it("spots iPhones and iPads", () => {
    expect(isIosDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe(true);
    expect(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe(false);
    expect(isIosDevice("Mozilla/5.0 (Linux; Android 14)")).toBe(false);
  });
});
