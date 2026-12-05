import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getPublicSetting } from "@/lib/queries";
import { LoginForm } from "./login-form";
import { Eyebrow } from "@/components/ui";
import { currentKabinet } from "@/lib/kabinet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kirish",
  description: "YoshlarWiki nomzodlari uchun shaxsiy kabinet.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/kirish" },
};

export default async function KirishPage() {
  // Allaqachon kirgan bo'lsa — to'g'ri kabinetga.
  if (await currentKabinet()) redirect("/kabinet");

  const contacts=await getPublicSetting<{telegram?:string}>("contacts");
  const telegram=contacts?.telegram||"";
  const contact=/^https:\/\/t\.me\//.test(telegram)?telegram:/^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegram)?`https://t.me/${telegram.replace(/^@/,"")}`:"";
  return (
    <div className="relative overflow-hidden">
      <div className="yw-apply-bg" aria-hidden />

      <div className="yw-container relative grid min-h-[calc(100dvh-220px)] place-items-center py-10 lg:py-16">
        <div className="w-full max-w-[440px]">
          <div className="text-center">
            <span className="yw-enter inline-block" style={{ animationDelay: "60ms" }}>
              <Eyebrow>Shaxsiy kabinet</Eyebrow>
            </span>
            <h1
              style={{ animationDelay: "160ms" }}
              className="yw-enter mt-5 text-[30px] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[36px]"
            >
              <span className="text-accent-text">Kirish</span>
            </h1>
            <p style={{ animationDelay: "240ms" }} className="yw-enter mt-3 text-[14.5px] leading-relaxed text-ink-2">
              Profilingizni tahrirlash uchun login va parolingizni kiriting.
            </p>
          </div>

          <div style={{ animationDelay: "300ms" }} className="yw-enter mt-8">
            <LoginForm contact={contact}/>
          </div>
        </div>
      </div>
    </div>
  );
}
