"use server";

import { revalidatePath } from "next/cache";

import { kabinetApi, sessionToken, type KabinetProfile } from "@/lib/kabinet";

export type SaveResult = { ok: boolean; message: string; warning?: boolean; auth?: boolean };

/** Profilni saqlash: saytdagi profil va Telegram post avtomatik yangilanadi. */
export async function saveProfileAction(profile: KabinetProfile, stagedPhoto?:{path:string;whitePath:string}): Promise<SaveResult> {
  const token = await sessionToken();
  if (!token) return { ok: false, message: "Sessiya tugagan. Qaytadan kiring.", auth: false };

  const res = await kabinetApi<{ message: string; warning?: boolean; slug?: string }>("save", { profile:{...profile,staged_photo:stagedPhoto} }, token);
  if (!res.ok) return { ok: false, message: res.message, auth: res.auth };

  if (res.slug) revalidatePath(`/yoshlar/${res.slug}`);
  revalidatePath("/yoshlar");
  revalidatePath("/");
  revalidatePath("/kabinet");
  return { ok: true, message: res.message, warning: "warning" in res && res.warning === true };
}

export async function photoUploadAction(
  mime: string,
  size: number,
  variant: "portrait" | "white",
): Promise<{ ok: true; path: string; uploadToken: string } | { ok: false; message: string }> {
  const token = await sessionToken();
  if (!token) return { ok: false, message: "Sessiya tugagan. Qaytadan kiring." };
  const res = await kabinetApi<{ path: string; uploadToken: string }>("photo-upload", { mime, size, variant }, token);
  return res.ok ? { ok: true, path: res.path, uploadToken: res.uploadToken } : { ok: false, message: res.message };
}

export async function photoConfirmAction(
  path: string,
  whitePath: string,
  slug: string,
): Promise<{ ok: boolean; message: string; photoUrl?: string }> {
  const token = await sessionToken();
  if (!token) return { ok: false, message: "Sessiya tugagan. Qaytadan kiring." };
  const res = await kabinetApi<{ message: string; photoUrl?: string }>("photo-confirm", { path, whitePath }, token);
  if (!res.ok) return { ok: false, message: res.message };
  revalidatePath(`/yoshlar/${slug}`);
  revalidatePath("/yoshlar");
  revalidatePath("/");
  return { ok: true, message: res.message, photoUrl: res.photoUrl };
}

/** VIP dizaynni tanlash — profil sahifasi darhol yangi dizaynda. */
export async function themeAction(theme: string): Promise<SaveResult> {
  const token = await sessionToken();
  if (!token) return { ok: false, message: "Sessiya tugagan. Qaytadan kiring.", auth: false };
  const res = await kabinetApi<{ message: string; slug?: string }>("theme", { theme }, token);
  if (!res.ok) return { ok: false, message: res.message, auth: res.auth };
  if (res.slug) revalidatePath(`/yoshlar/${res.slug}`);
  revalidatePath("/kabinet");
  return { ok: true, message: res.message, warning: "warning" in res && res.warning === true };
}
