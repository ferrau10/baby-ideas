import { describe, expect, it } from "vitest";
import { ageInMonths, birthDateForAge, parseNewBaby } from "../src/lib/baby";
import { hashSecret, newSecret, sameHash } from "../src/lib/secrets";

const now = new Date("2026-12-15T10:00:00Z");

describe("ageInMonths", () => {
  it("counts whole months", () => {
    expect(ageInMonths("2026-03-15", now)).toBe(9);
    expect(ageInMonths("2026-03-16", now)).toBe(8);
    expect(ageInMonths("2026-12-01", now)).toBe(0);
  });
  it("never goes below 0", () => {
    expect(ageInMonths("2027-01-01", now)).toBe(0);
  });
});

describe("birthDateForAge", () => {
  it.each([6, 7, 9, 12])("reads back as %i months, even if the server clock is a day behind", (m) => {
    const today = new Date(2026, 11, 15);
    const date = birthDateForAge(m, today);
    expect(ageInMonths(date, now)).toBe(m);
    expect(ageInMonths(date, new Date("2026-12-14T23:00:00Z"))).toBe(m);
  });
  it("handles short months", () => {
    expect(ageInMonths(birthDateForAge(1, new Date(2026, 2, 31)), new Date("2026-03-31T10:00:00Z"))).toBe(1);
  });
});

describe("parseNewBaby", () => {
  it("accepts a name and a birth date and tidies the name", () => {
    expect(parseNewBaby({ name: "  Emil  ", birthDate: "2026-03-15" }, now)).toEqual({
      ok: true,
      baby: { name: "Emil", birthDate: "2026-03-15" },
    });
  });
  it("rejects a missing name, a bad or future date, and a too-long name", () => {
    expect(parseNewBaby({ name: " ", birthDate: "2026-03-15" }, now).ok).toBe(false);
    expect(parseNewBaby({ name: "Emil", birthDate: "2026-02-31" }, now).ok).toBe(false);
    expect(parseNewBaby({ name: "Emil", birthDate: "next week" }, now).ok).toBe(false);
    expect(parseNewBaby({ name: "Emil", birthDate: "2027-05-01" }, now).ok).toBe(false);
    expect(parseNewBaby({ name: "Emil", birthDate: "2015-05-01" }, now).ok).toBe(false);
    expect(parseNewBaby({ name: "x".repeat(41), birthDate: "2026-03-15" }, now).ok).toBe(false);
    expect(parseNewBaby(null, now).ok).toBe(false);
  });
});

describe("secrets", () => {
  it("makes long, different random secrets", () => {
    const a = newSecret();
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(newSecret()).not.toBe(a);
  });
  it("stores only a hash that still matches", () => {
    const secret = newSecret();
    const hash = hashSecret(secret);
    expect(hash).not.toContain(secret);
    expect(sameHash(hash, hashSecret(secret))).toBe(true);
    expect(sameHash(hash, hashSecret("other"))).toBe(false);
  });
});
