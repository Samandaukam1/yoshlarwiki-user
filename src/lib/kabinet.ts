import "server-only";

import { cookies } from "next/headers";

/**
 * Nomzod kabineti — admin panel API'si orqali ishlaydi (serverdan serverga).
 * Sayt bazaga yozmaydi va maxfiy kalit saqlamaydi: hamma tekshiruv admin
 * panelda, sessiya tokeni bo'yicha (har kim faqat o'z profiliga kiradi).
 */

export const SESSION_COOKIE = "yw_kabinet";

const ADMIN_URL = (
  process.env.NEXT_PUBLIC_ADMIN_URL ||
  (process.env.NODE_ENV === "production" ? "https://yoshlarwiki-admin.vercel.app" : "http://localhost:3001")
).replace(/\/+$/, "");

export type KabinetEducation = { institution: string; degree: string; start_year: string; end_year: string; study_status?: ""|"studying"|"graduated" };
export type KabinetExperience = { year_label: string; title: string; description: string };
export type KabinetAchievement = { title: string; year: string; description: string };
export type KabinetProject = { title: string; url: string; description: string };
export type KabinetSocial = { platform: string; url: string };

export type KabinetProfile = {
  full_name: string;
  title: string;
  intro: string;
  about: string;
  birth_date: string;
  birth_place: string;
  activity_field: string;
  direction: string;
  specialization: string;
  years_experience: string;
  video_url: string;
  education: KabinetEducation[];
  experience: KabinetExperience[];
  achievements: KabinetAchievement[];
  projects: KabinetProject[];
  socials: KabinetSocial[];
};

export type KabinetView = {
  profile: KabinetProfile;
  slug: string;
  status: string;
  profileUrl: string;
  portraitUrl: string | null;
  postUrl: string | null;
  login: string;
  expiresAt: string;
  isVip: boolean;
  vipTheme: "default" | "navy" | "pink" | "gold";
};

export type ApiResult<T = object> = ({ ok: true } & T) | { ok: false; message: string; auth?: boolean };

export async function kabinetApi<T = object>(
  action: string,
  body: Record<string, unknown> = {},
  token?: string | null,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${ADMIN_URL}/api/kabinet`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ action, ...body }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (!data) return { ok: false, message: "Server javob bermadi. Birozdan keyin qayta urinib koʻring." };
    if (res.status === 401) return { ok: false, message: "message" in data ? data.message : "Qaytadan kiring.", auth: false };
    return data;
  } catch {
    return { ok: false, message: "Server bilan bogʻlanib boʻlmadi. Internetni tekshirib, qayta urinib koʻring." };
  }
}

export async function sessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function setSession(token: string, expiresAt: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Joriy nomzod (kabinet ma'lumotlari). Sessiya yo'q / tugagan bo'lsa — null. */
export async function currentKabinet(): Promise<KabinetView | null> {
  const token = await sessionToken();
  if (!token) return null;
  const res = await kabinetApi<{ data: KabinetView }>("me", {}, token);
  return res.ok ? res.data : null;
}
