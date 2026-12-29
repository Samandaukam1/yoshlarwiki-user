import Link from "next/link";
import { ArrowRight, FileText, Play } from "lucide-react";

import { CandidateCard, CategoryCard, CategoryTile } from "@/components/cards";
import { Ambient } from "@/components/ambient";
import { HeroMarquee } from "@/components/home/hero-marquee";
import { Reveal } from "@/components/reveal";
import { StatsBar, StatsList } from "@/components/stats";
import { ButtonLink, Eyebrow, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/lib/site";
import {
  getCategories,
  getMarqueeCandidates,
  getStats,
  searchCandidates,
} from "@/lib/queries";

export const revalidate = 60;

const siteIdentity = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      alternateName: ["YoshlarWiki", siteConfig.domain],
      description: siteConfig.description,
      inLanguage: "uz",
      publisher: { "@id": `${siteConfig.url}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      url: siteConfig.url,
      name: siteConfig.name,
      logo: `${siteConfig.url}/assets/brand/png/logo-mark-512.png`,
    },
  ],
};

export default async function HomePage() {
  const [people, categories, stats, featured] = await Promise.all([
    getMarqueeCandidates(),
    getCategories(),
    getStats(),
    searchCandidates({ limit: 8, sort: "recent" }),
  ]);

  const tileCategories = categories.slice(0, 7);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(siteIdentity).replace(/</g, "\\u003c"),
        }}
      />
      <Ambient />

      {/* ============================ HERO ============================ */}
      <section className="relative">
        <div className="yw-hero-bg" aria-hidden />

        {/* Haqiqiy yoshlar portretlari — chapdan o'ngga suzuvchi karusel.
            Ekran chetidan chetigacha yoyiladi (konteynerdan tashqarida). */}
        <div className="yw-enter relative pt-5 lg:pt-12" style={{ animationDelay: "60ms" }}>
          <HeroMarquee candidates={people} />
        </div>

        <div className="yw-container relative">
          <div className="mx-auto max-w-[680px] pb-14 pt-10 text-center lg:max-w-[640px] lg:pb-16 lg:pt-16">
            <span className="yw-enter inline-block" style={{ animationDelay: "80ms" }}>
              <Eyebrow>Yoshlar ensiklopediyasi</Eyebrow>
            </span>

            <h1
              style={{ animationDelay: "180ms" }}
              className="yw-enter mt-5 text-[36px] font-extrabold leading-[1.06] tracking-[-0.035em] text-ink sm:text-[48px] lg:mt-6 lg:text-[64px]"
            >
              Yoshlar haqida.{" "}
              <span className="text-accent-text">
                Yoshlar <span className="yw-underline">tomonidan.</span>
              </span>
            </h1>

            <p
              style={{ animationDelay: "320ms" }}
              className="yw-enter mx-auto mt-6 max-w-[520px] text-[15px] leading-[1.75] text-ink-2 lg:text-[16px]"
            >
              Iqtidorli, faol va tashabbuskor yoshlar haqidagi maʼlumotlarni bir
              joyda jamlaymiz va dunyoga tanitamiz.
            </p>

            <div
              style={{ animationDelay: "440ms" }}
              className="yw-enter mt-8 flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-8"
            >
              <ButtonLink href="/yoshlar" size="lg" className="yw-press">
                Yoshlarni kashf eting
                <ArrowRight className="size-[18px]" />
              </ButtonLink>

              <Link
                href="/biz-haqimizda#qanday-ishlaydi"
                className="yw-press inline-flex items-center gap-3 text-[15px] font-semibold text-ink transition-all hover:gap-4 hover:text-accent-text"
              >
                Qanday ishlaydi?
                <span className="grid size-8 place-items-center rounded-full border-[1.5px] border-accent-text text-accent-text">
                  <Play className="size-3 fill-current" strokeWidth={0} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ STATISTIKA — desktopda hero ostida ============== */}
      <section
        aria-label="Platforma statistikasi"
        className="yw-container relative hidden lg:block"
      >
        <StatsBar stats={stats} />
      </section>

      {/* ======================= KATEGORIYALAR ======================== */}
      <section className="yw-container mt-10 lg:mt-24">
        <Reveal>
          <SectionHeading title="Kategoriyalar" href="/kategoriyalar" />
        </Reveal>

        {/* Mobil: dizayndagi 4×2 kompakt katak */}
        <div className="mt-4 grid grid-cols-4 gap-2.5 lg:hidden">
          {tileCategories.map((category, index) => (
            <Reveal key={category.id} delay={index * 55}>
              <CategoryTile category={category} />
            </Reveal>
          ))}
          <Reveal delay={tileCategories.length * 55}>
          <Link
            href="/ariza"
            className="yw-glass yw-glass-hover flex h-full flex-col items-center gap-2.5 rounded-[18px] px-2.5 py-4 text-center"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent-soft-fg">
              <FileText className="size-[19px]" strokeWidth={1.8} />
            </span>
            <span className="text-[12px] font-medium leading-[1.35] text-ink-2">
              Ariza topshirish
            </span>
          </Link>
          </Reveal>
        </div>

        <Link
          href="/kategoriyalar"
          className="yw-glass yw-press mt-2.5 flex h-14 items-center justify-center gap-2 rounded-[18px] text-[14px] font-semibold text-accent-text hover:gap-3 lg:hidden"
        >
          Barcha kategoriyalar
          <ArrowRight className="size-4" />
        </Link>

        {/* Desktop: kengroq kartalar */}
        <div className="mt-6 hidden gap-4 lg:grid lg:grid-cols-4">
          {categories.slice(0, 8).map((category, index) => (
            <Reveal key={category.id} delay={index * 60}>
              <CategoryCard category={category} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ========= BIZ HAQIMIZDA — mobilda kategoriyalardan keyin ===== */}
      <section className="yw-container mt-12 lg:hidden">
        <Reveal>
          <h2 className="mb-3.5 text-[20px] font-bold tracking-[-0.01em] text-ink">
            Biz haqimizda
          </h2>
          <StatsList stats={stats} />
        </Reveal>
      </section>

      {/* ============================ YOSHLAR ========================= */}
      {featured.items.length > 0 ? (
        <section className="yw-container mt-14 lg:mt-24">
          <Reveal>
            <SectionHeading
              title="Yoshlar"
              href="/yoshlar"
              linkLabel="Barchasini koʻrish"
            />
          </Reveal>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.items.slice(0, 4).map((candidate, index) => (
              <Reveal key={candidate.id} delay={index * 70}>
                <CandidateCard candidate={candidate} priority={index === 0} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* ====================== ARIZA CHAQIRIQ ======================== */}
      <section className="yw-container mt-14 lg:mt-24">
        <Reveal className="yw-glass relative overflow-hidden rounded-[28px] px-6 py-10 text-center sm:px-10 lg:py-14">
          <div className="yw-apply-bg" aria-hidden />
          <div className="relative mx-auto max-w-[560px]">
            <Eyebrow>Ariza topshirish</Eyebrow>
            <h2 className="mt-4 text-[26px] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink lg:text-[34px]">
              Yoshlar ensiklopediyasiga{" "}
              <span className="text-accent-text">ariza qoldiring</span>
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">
              Oʻzingiz haqingizdagi maʼlumotlarni biz bilan boʻlishing va boshqa
              yoshlar uchun ilhom manbaiga aylaning.
            </p>
            <ButtonLink href="/ariza" size="lg" className="yw-press mt-7">
              Ariza yuborish
              <ArrowRight className="size-[18px]" />
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
