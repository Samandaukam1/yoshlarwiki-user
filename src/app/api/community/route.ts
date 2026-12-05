import { createHmac } from "node:crypto";
import { sessionToken } from "@/lib/kabinet";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ ok: false }, { status: 400 });
  const token = await sessionToken();
  const admin = (
    process.env.NEXT_PUBLIC_ADMIN_URL || "https://yoshlarwiki-admin.vercel.app"
  ).replace(/\/$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  if (body.action === "view") {
    const secret = process.env.COMMUNITY_SHARED_SECRET;
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (!secret || !ip) return Response.json({ ok: false }, { status: 503 });
    const visitor = createHmac("sha256", secret)
        .update(ip + new Date().toISOString().slice(0, 10))
        .digest("hex"),
      time = Date.now().toString();
    headers["x-yw-visitor"] = visitor;
    headers["x-yw-time"] = time;
    headers["x-yw-signature"] = createHmac("sha256", secret)
      .update(visitor + ":" + time)
      .digest("hex");
  }
  const response = await fetch(`${admin}/api/community`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return new Response(await response.text(), {
    status: response.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
