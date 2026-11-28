import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { KabinetEditor } from "./editor";
import { currentKabinet } from "@/lib/kabinet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shaxsiy kabinet",
  robots: { index: false, follow: false },
};

export default async function KabinetPage() {
  const kabinet = await currentKabinet();
  if (!kabinet) redirect("/kirish");

  return (
    <div className="relative">
      <div className="yw-apply-bg yw-apply-bg--plain" aria-hidden />
      <div className="yw-container relative py-8 lg:py-12">
        <KabinetEditor data={kabinet} />
      </div>
    </div>
  );
}
