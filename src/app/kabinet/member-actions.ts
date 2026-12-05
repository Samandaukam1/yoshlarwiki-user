"use server";
import { revalidatePath } from "next/cache";
import { kabinetApi, sessionToken, clearSession } from "@/lib/kabinet";
export async function memberAction(
  action: string,
  body: Record<string, unknown> = {},
) {
  if (
    ![
      "dashboard",
      "like",
      "notification-read",
      "article-submit",
      "article-upload",
      "account-settings",
    ].includes(action)
  )
    return { ok: false as const, message: "Nomaʼlum amal." };
  const token = await sessionToken();
  if (!token)
    return { ok: false as const, message: "Avval hisobingizga kiring." };
  const result = await kabinetApi<{
    message?: string;
    id?: number;
    path?: string;
    uploadToken?: string;
    url?: string;
    liked?: boolean;
    count?: number;
    reauth?: boolean;
  }>(action, body, token);
  if (result.ok) {
    revalidatePath("/kabinet");
    if (result.reauth) await clearSession();
  }
  return result;
}
