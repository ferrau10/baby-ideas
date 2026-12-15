import "server-only";
import { cookies } from "next/headers";
import { ageInMonths, type NewBaby } from "@/lib/baby";
import { hashSecret, newSecret } from "@/lib/secrets";
import { getSupabase } from "@/lib/supabase-server";

export const OWNER_COOKIE = "baby_owner";
const ONE_YEAR = 60 * 60 * 24 * 365;

export type BabyInfo = { name: string; ageMonths: number };

/** Creates the family and returns the owner secret, which only ever goes into the cookie. */
export async function createFamily(baby: NewBaby): Promise<string> {
  const ownerSecret = newSecret();
  const { error } = await getSupabase().from("families").insert({
    baby_name: baby.name,
    birth_date: baby.birthDate,
    owner_secret_hash: hashSecret(ownerSecret),
    share_secret: newSecret(),
  });
  if (error) throw new Error("Could not save the family.");
  return ownerSecret;
}

export async function setOwnerCookie(ownerSecret: string): Promise<void> {
  (await cookies()).set(OWNER_COOKIE, ownerSecret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

/** The family for the owner cookie on this request, or null if there is none (or it does not match). */
export async function currentFamily(): Promise<{ id: string; name: string; birthDate: string } | null> {
  const secret = (await cookies()).get(OWNER_COOKIE)?.value;
  if (!secret || secret.length > 200) return null;
  const { data, error } = await getSupabase()
    .from("families")
    .select("id, baby_name, birth_date")
    .eq("owner_secret_hash", hashSecret(secret))
    .maybeSingle();
  if (error) throw new Error("Could not read the family.");
  if (!data) return null;
  return { id: data.id as string, name: data.baby_name as string, birthDate: data.birth_date as string };
}

/** The baby for the owner cookie on this request, or null if there is none (or it does not match). */
export async function currentBaby(now = new Date()): Promise<BabyInfo | null> {
  const family = await currentFamily();
  return family ? { name: family.name, ageMonths: ageInMonths(family.birthDate, now) } : null;
}

/**
 * The owner secret from this phone's cookie, but only if it belongs to a real family.
 * Used to build the private restore link in Settings.
 */
export async function currentOwnerSecret(): Promise<string | null> {
  const family = await currentFamily();
  if (!family) return null;
  return (await cookies()).get(OWNER_COOKIE)?.value ?? null;
}

/** Puts a baby on this phone from an owner secret (the restore link). False if the secret matches no family. */
export async function restoreFromSecret(secret: unknown): Promise<boolean> {
  if (typeof secret !== "string" || secret.length === 0 || secret.length > 200) return false;
  const { data, error } = await getSupabase().from("families").select("id").eq("owner_secret_hash", hashSecret(secret)).maybeSingle();
  if (error) throw new Error("Could not read the family.");
  if (!data) return false;
  await setOwnerCookie(secret);
  return true;
}
