import { currentKabinet } from "@/lib/kabinet";
export const dynamic = "force-dynamic";
export async function GET() {
  const data = await currentKabinet();
  return Response.json(
    data ? { name: data.profile.full_name, photo: data.portraitUrl } : null,
    { headers: { "Cache-Control": "no-store" } },
  );
}
