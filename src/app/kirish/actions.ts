"use server";

import { redirect } from "next/navigation";

import { clearSession, kabinetApi, sessionToken, setSession } from "@/lib/kabinet";

export type LoginState = { status: "idle" | "error"; message: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const login = String(formData.get("login") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!login || !password) return { status: "error", message: "Login va parolni kiriting." };

  const res = await kabinetApi<{ token: string; expiresAt: string }>("login", { login, password });
  if (!res.ok) return { status: "error", message: res.message };

  await setSession(res.token, res.expiresAt);
  redirect("/kabinet");
}

export async function logoutAction() {
  const token = await sessionToken();
  if (token) await kabinetApi("logout", {}, token);
  await clearSession();
  redirect("/kirish");
}
