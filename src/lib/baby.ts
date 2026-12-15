// Plain helpers for the baby's name and birth date. No database or browser code here.

export type NewBaby = { name: string; birthDate: string };

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(date: string): [number, number, number] | null {
  const m = DATE.exec(date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  return [y, mo, d];
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Whole months between a birth date (YYYY-MM-DD) and today. Never below 0. */
export function ageInMonths(birthDate: string, now: Date): number {
  const b = parts(birthDate);
  if (!b) return 0;
  const [ny, nm, nd] = [now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate()];
  let months = (ny - b[0]) * 12 + (nm - b[1]);
  if (nd < b[2]) months -= 1;
  return Math.max(0, months);
}

/**
 * A birth date for "about N months old", used when the parent taps an age instead of typing a date.
 * It lands a few days early so the age still reads N months if the server's clock is a day behind the phone.
 */
export function birthDateForAge(months: number, today: Date): string {
  const d = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay) - 3);
  return isoDate(d);
}

export const MAX_NAME = 40;
const MAX_AGE_MONTHS = 36;

/** Checks what the Start screen sent. Returns the cleaned values or a short, friendly reason. */
export function parseNewBaby(input: unknown, now: Date): { ok: true; baby: NewBaby } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null) return { ok: false, error: "Please add your baby's name." };
  const { name, birthDate } = input as Record<string, unknown>;
  const cleanName = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
  if (!cleanName) return { ok: false, error: "Please add your baby's name." };
  if (cleanName.length > MAX_NAME) return { ok: false, error: "That name is a bit long. Please use a shorter one." };
  if (typeof birthDate !== "string" || !parts(birthDate)) return { ok: false, error: "Please check the birth date." };
  const tomorrow = new Date(now.getTime() + 86400000);
  if (birthDate > isoDate(tomorrow)) return { ok: false, error: "That birth date is in the future." };
  if (ageInMonths(birthDate, now) > MAX_AGE_MONTHS) return { ok: false, error: "This app is for babies up to about 12 months." };
  return { ok: true, baby: { name: cleanName, birthDate } };
}
