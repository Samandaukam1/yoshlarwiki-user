import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MemberPortal } from "./portal";
import type { MemberDashboard } from "@/lib/member-types";
import { currentKabinet,kabinetApi,sessionToken } from "@/lib/kabinet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shaxsiy kabinet",
  robots: { index: false, follow: false },
};

export default async function KabinetPage({searchParams}:{searchParams:Promise<{bolim?:string}>}) {
  const kabinet = await currentKabinet();
  if (!kabinet) redirect("/kirish");

  const {bolim}=await searchParams;
  const dashboard=await kabinetApi<{data:MemberDashboard}>("dashboard",{},await sessionToken());
  if(!dashboard.ok) return <p className="yw-container py-10">{dashboard.message}</p>;
  return (
    <div className="relative">
      <div className="yw-apply-bg yw-apply-bg--plain" aria-hidden />
      <div className="yw-container relative py-8 lg:py-12">
        <MemberPortal data={kabinet} dashboard={dashboard.data} initial={bolim}/>
      </div>
    </div>
  );
}
