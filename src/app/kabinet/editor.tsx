"use client";

import {
  Award,
  Briefcase,
  Check,
  Crown,
  Lock,
  Palette,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  ImageUp,
  Link2,
  Loader2,
  LogOut,
  Plus,
  Save,
  Trash2,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState, useTransition } from "react";

import { photoUploadAction, saveProfileAction, themeAction } from "./actions";
import { KabinetIcon } from "@/components/kabinet-icon";
import { Eyebrow } from "@/components/ui";
import type { KabinetProfile, KabinetView } from "@/lib/kabinet";
import { preloadBackgroundModel, processPortrait } from "@/lib/remove-bg";

const LABEL = "mb-2 block text-[13px] font-semibold text-ink";
const INPUT =
  "h-12 w-full rounded-[10px] border border-line bg-surface px-4 text-[16px] sm:text-[14px] text-ink outline-none transition-colors focus:border-accent-text";
const TEXTAREA =
  "w-full rounded-[10px] border border-line bg-surface px-4 py-3 text-[16px] sm:text-[14px] leading-relaxed text-ink outline-none transition-colors focus:border-accent-text";

const SOCIALS = [
  { value: "telegram", label: "Telegram" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
  { value: "tiktok", label: "TikTok" },
  { value: "x", label: "X (Twitter)" },
  { value: "website", label: "Shaxsiy sayt" },
];

type Feedback = { tone: "success" | "error"; text: string } | null;

/* ------------------------------------------------------------------ */
/* Muddat: qolgan vaqt                                                */
/* ------------------------------------------------------------------ */

function Left({ until }: { until: string }) {
  const end = new Date(until).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, end - now);
  const total = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const text = `${Math.floor(total / 86400)} kun ${pad(Math.floor((total % 86400) / 3600))}:${pad(
    Math.floor((total % 3600) / 60),
  )}:${pad(total % 60)}`;
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Asosiy komponent                                                   */
/* ------------------------------------------------------------------ */

export function KabinetEditor({ data,onSaved }: { data: KabinetView;onSaved?:(message:string)=>void }) {
  const [stagedPhoto,setStagedPhoto]=useState<{path:string;whitePath:string}|undefined>();
  const [p, setP] = useState<KabinetProfile>(data.profile);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [saving, startSave] = useTransition();

  const set = <K extends keyof KabinetProfile>(key: K, value: KabinetProfile[K]) => {
    setP((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setFeedback(null);
  };

  // Saqlanmagan o'zgarish bilan sahifadan chiqishda ogohlantirish.
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const save = () => {
    if (p.full_name.trim().length < 3) {
      setFeedback({ tone: "error", text: "F.I.Sh ni toʻliq yozing." });
      return;
    }
    setFeedback(null);
    startSave(async () => {
      const res = await saveProfileAction(p,stagedPhoto);
      if (res.auth === false) {
        window.location.href = "/kirish";
        return;
      }
      setFeedback({ tone: res.ok && !res.warning ? "success" : "error", text: res.message });
      if (res.ok) {setDirty(false);onSaved?.(res.message);}
    });
  };

  return (
    <div className="mx-auto max-w-[920px]">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1">
          <Eyebrow>Shaxsiy kabinet</Eyebrow>
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[34px]">
            {data.profile.full_name}
          </h1>
          <p className="mt-2 text-[13.5px] text-ink-2">
            Login: <b className="text-ink">{data.login}</b> · Muddat:{" "}
            <b className="text-ink">
              <Left until={data.expiresAt} />
            </b>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/yoshlar/${data.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[14px] font-semibold text-ink transition-colors hover:bg-surface-hover"
          >
            <ExternalLink className="size-4" /> Profilni koʻrish
          </a>

        </div>
      </div>

      {/* Saqlash paneli */}
      <div className="sticky top-3 z-30 mt-6 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface/95 px-4 py-3 shadow-yw backdrop-blur">
        <p className="min-w-0 flex-1 text-[13px]">
          {feedback ? (
            <span className={`inline-flex items-start gap-2 ${feedback.tone === "error" ? "text-danger" : "text-success"}`}>
              {feedback.tone === "error" ? (
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              ) : (
                <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2.4} />
              )}
              {feedback.text}
            </span>
          ) : dirty ? (
            <span className="text-ink-2">Saqlanmagan oʻzgarishlar bor.</span>
          ) : (
            <span className="text-ink-3">Maʼlumotlarni tahrirlang va «Saqlash»ni bosing.</span>
          )}
        </p>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-accent px-6 text-[14px] font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-[18px] animate-spin" /> : <Save className="size-[18px]" />}
          {saving ? "Saqlanmoqda…" : "Saqlash"}
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid min-w-0 content-start gap-6">


          {/* Asosiy */}
          <Section icon={UserRound} title="Asosiy maʼlumot">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="F.I.Sh" className="sm:col-span-2">
                <input value={p.full_name} onChange={(e) => set("full_name", e.target.value)} maxLength={120} className={INPUT} />
              </Field>
              <Field label="Kasbi / unvoni" className="sm:col-span-2">
                <input value={p.title} onChange={(e) => set("title", e.target.value)} maxLength={160} className={INPUT} />
              </Field>
              <Field label="Qisqa tanishtiruv" className="sm:col-span-2">
                <textarea rows={3} value={p.intro} onChange={(e) => set("intro", e.target.value)} maxLength={600} className={TEXTAREA} />
              </Field>
              <Field label="Oʻzim haqimda" className="sm:col-span-2">
                <textarea rows={7} value={p.about} onChange={(e) => set("about", e.target.value)} maxLength={6000} className={TEXTAREA} />
              </Field>
              <Field label="Tugʻilgan sana">
                <input
                  type="date"
                  value={p.birth_date}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => set("birth_date", e.target.value)}
                  className={INPUT}
                />
              </Field>
              <Field label="Tugʻilgan joyi">
                <input value={p.birth_place} onChange={(e) => set("birth_place", e.target.value)} maxLength={160} className={INPUT} />
              </Field>
              <Field label="Faoliyat sohasi">
                <input value={p.activity_field} onChange={(e) => set("activity_field", e.target.value)} maxLength={160} className={INPUT} />
              </Field>
              <Field label="Yoʻnalish">
                <input value={p.direction} onChange={(e) => set("direction", e.target.value)} maxLength={160} className={INPUT} />
              </Field>
              <Field label="Mutaxassislik">
                <input value={p.specialization} onChange={(e) => set("specialization", e.target.value)} maxLength={160} className={INPUT} />
              </Field>
              <Field label="Ish tajribasi (yil)">
                <input
                  value={p.years_experience}
                  inputMode="numeric"
                  maxLength={2}
                  onChange={(e) => set("years_experience", e.target.value.replace(/\D/g, ""))}
                  className={INPUT}
                />
              </Field>
              <Field label="Video havolasi (YouTube)" className="sm:col-span-2">
                <input value={p.video_url} inputMode="url" onChange={(e) => set("video_url", e.target.value)} className={INPUT} />
              </Field>
            </div>
          </Section>

          <Section icon={GraduationCap} title="Taʼlim">
            <ListEditor
              items={p.education}
              onChange={(v) => set("education", v)}
              blank={{ institution: "", degree: "", start_year: "", end_year: "" }}
              addLabel="Taʼlim qoʻshish"
              render={(x, u) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Oʻquv joyi" className="sm:col-span-2">
                    <input value={x.institution} onChange={(e) => u({ institution: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Yoʻnalish / daraja" className="sm:col-span-2">
                    <input value={x.degree} onChange={(e) => u({ degree: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Taʼlim holati" className="sm:col-span-2"><select value={x.study_status||""} onChange={e=>u({study_status:e.target.value as ""|"studying"|"graduated"})} className={INPUT}><option value="">Holati nomaʼlum</option><option value="studying">Hozir oʻqimoqda</option><option value="graduated">Oʻqishni tugatgan</option></select></Field>
                  <Field label="Boshlagan yili">
                    <YearInput value={x.start_year} onChange={(v) => u({ start_year: v })} />
                  </Field>
                  <Field label="Tugatgan yili">
                    <YearInput value={x.end_year} onChange={(v) => u({ end_year: v })} />
                  </Field>
                </div>
              )}
            />
          </Section>

          <Section icon={Briefcase} title="Ish tajribasi">
            <ListEditor
              items={p.experience}
              onChange={(v) => set("experience", v)}
              blank={{ year_label: "", title: "", description: "" }}
              addLabel="Tajriba qoʻshish"
              render={(x, u) => (
                <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
                  <Field label="Yillar">
                    <input value={x.year_label} onChange={(e) => u({ year_label: e.target.value })} maxLength={40} className={INPUT} />
                  </Field>
                  <Field label="Lavozim va tashkilot">
                    <input value={x.title} onChange={(e) => u({ title: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Tavsif" className="sm:col-span-2">
                    <textarea rows={2} value={x.description} onChange={(e) => u({ description: e.target.value })} className={TEXTAREA} />
                  </Field>
                </div>
              )}
            />
          </Section>

          <Section icon={Award} title="Yutuqlar">
            <ListEditor
              items={p.achievements}
              onChange={(v) => set("achievements", v)}
              blank={{ title: "", year: "", description: "" }}
              addLabel="Yutuq qoʻshish"
              render={(x, u) => (
                <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                  <Field label="Yutuq">
                    <input value={x.title} onChange={(e) => u({ title: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Yili">
                    <YearInput value={x.year} onChange={(v) => u({ year: v })} />
                  </Field>
                </div>
              )}
            />
          </Section>

          <Section icon={FolderKanban} title="Loyihalar">
            <ListEditor
              items={p.projects}
              onChange={(v) => set("projects", v)}
              blank={{ title: "", url: "", description: "" }}
              addLabel="Loyiha qoʻshish"
              render={(x, u) => (
                <div className="grid gap-3">
                  <Field label="Loyiha nomi">
                    <input value={x.title} onChange={(e) => u({ title: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Havola">
                    <input value={x.url} inputMode="url" onChange={(e) => u({ url: e.target.value })} className={INPUT} />
                  </Field>
                  <Field label="Tavsif">
                    <textarea rows={2} value={x.description} onChange={(e) => u({ description: e.target.value })} className={TEXTAREA} />
                  </Field>
                </div>
              )}
            />
          </Section>

          <Section icon={Link2} title="Ijtimoiy tarmoqlar">
            <ListEditor
              items={p.socials}
              onChange={(v) => set("socials", v)}
              blank={{ platform: "telegram", url: "" }}
              addLabel="Tarmoq qoʻshish"
              render={(x, u) => (
                <div className="grid gap-3 sm:grid-cols-[170px_1fr]">
                  <Field label="Tarmoq">
                    <select value={x.platform} onChange={(e) => u({ platform: e.target.value })} className={INPUT}>
                      {SOCIALS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Username yoki havola">
                    <input
                      value={x.url}
                      autoCapitalize="none"
                      autoCorrect="off"
                      onChange={(e) => u({ url: e.target.value.trim() })}
                      className={INPUT}
                    />
                  </Field>
                </div>
              )}
            />
          </Section>
        </div>

        {/* O'ng ustun: rasm */}
        <aside className="grid content-start gap-6">
          <PhotoCard slug={data.slug} initial={data.portraitUrl} name={data.profile.full_name} onStage={photo=>{setStagedPhoto(photo);setDirty(true);}} />
          <div className="rounded-card border border-line bg-surface p-5 text-[13px] leading-relaxed text-ink-2">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <KabinetIcon className="size-[18px] text-accent-text" /> Eslatma
            </p>
            <p className="mt-2">
              «Saqlash» bosilganda saytdagi profilingiz va Telegram kanaldagi postingiz avtomatik yangilanadi.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* VIP dizayn                                                         */
/* ------------------------------------------------------------------ */

type ThemeKey = KabinetView["vipTheme"];

type Palette = { bg: string; surface: string; line: string; text: string; text2: string; accent: string; accentFg: string };

const DESIGNS: { key: ThemeKey; label: string; hint: string; light: Palette; dark: Palette }[] = [
  {
    key: "default",
    label: "Odatiy",
    hint: "Saytning oddiy dizayni",
    light: { bg: "#f6f2ea", surface: "#fffdf9", line: "#e8e1d5", text: "#0a1020", text2: "#575d6e", accent: "#0050fa", accentFg: "#fff" },
    dark: { bg: "#000c1a", surface: "#04101f", line: "#142440", text: "#ffffff", text2: "#9aa8bd", accent: "#0f5df7", accentFg: "#fff" },
  },
  {
    key: "navy",
    label: "Toʻq koʻk",
    hint: "Navy blue · Monospace",
    light: { bg: "#eef2fb", surface: "#f8faff", line: "#d3dcf0", text: "#0a1838", text2: "#3d4c72", accent: "#14307a", accentFg: "#fff" },
    dark: { bg: "#071027", surface: "#0c1838", line: "#1c2d5c", text: "#eef3ff", text2: "#a9b8de", accent: "#4f86ff", accentFg: "#fff" },
  },
  {
    key: "pink",
    label: "Toʻq pushti",
    hint: "Deep pink · Monospace",
    light: { bg: "#fcf0f5", surface: "#fffafc", line: "#f0d2e0", text: "#3a0820", text2: "#7a3a59", accent: "#ad1457", accentFg: "#fff" },
    dark: { bg: "#1f0616", surface: "#2c0a20", line: "#511840", text: "#fff0f7", text2: "#f0b3d0", accent: "#ff3d97", accentFg: "#1f0616" },
  },
  {
    key: "gold",
    label: "Gold",
    hint: "Oltin · Monospace",
    light: { bg: "#fbf6e9", surface: "#fffcf3", line: "#ebdfbd", text: "#2b2108", text2: "#6b5a2c", accent: "#9a7412", accentFg: "#fff" },
    dark: { bg: "#120e05", surface: "#1d170a", line: "#3a2f15", text: "#fbf4e0", text2: "#d8c690", accent: "#e0b43a", accentFg: "#1a1404" },
  },
];

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

/** Kichik profil ko'rinishi — tanlangan ranglarda, nomzodning o'z rasmi bilan. */
function MiniProfile({ c, photo, name, mono, mode }: { c: Palette; photo: string | null; name: string; mono: boolean; mode: string }) {
  const first = name.split(/\s+/).slice(0, 2).join(" ");
  return (
    <div className="relative flex h-full flex-col p-2.5" style={{ background: c.bg, color: c.text, fontFamily: mono ? MONO : undefined }}>
      <div className="flex items-center justify-between">
        <span className="h-1.5 w-8 rounded-full" style={{ background: c.accent }} />
        <span className="text-[8px] font-semibold uppercase tracking-wider" style={{ color: c.text2 }}>
          {mode}
        </span>
      </div>
      <div className="mt-2 flex flex-1 items-end gap-2">
        <div className="min-w-0 flex-1 pb-1">
          <p className="truncate text-[10px] font-bold leading-tight">{first}</p>
          <span className="mt-1.5 block h-1 w-[85%] rounded-full" style={{ background: c.line }} />
          <span className="mt-1 block h-1 w-[65%] rounded-full" style={{ background: c.line }} />
          <span
            className="mt-2 inline-block rounded-[4px] px-1.5 py-0.5 text-[7.5px] font-bold"
            style={{ background: c.accent, color: c.accentFg }}
          >
            Profil
          </span>
        </div>
        <div
          className="relative h-[64px] w-[48px] shrink-0 overflow-hidden rounded-[6px] border"
          style={{ background: c.surface, borderColor: c.line }}
        >
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="absolute inset-0 size-full object-cover object-top" />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function DesignPicker({
  isVip,
  initial,
  slug,
  photo,
  name,
}: {
  isVip: boolean;
  initial: ThemeKey;
  slug: string;
  photo: string | null;
  name: string;
}) {
  const [theme, setTheme] = useState<ThemeKey>(initial);
  const [saving, start] = useTransition();
  const [pendingKey, setPendingKey] = useState<ThemeKey | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const choose = (key: ThemeKey) => {
    if (!isVip || key === theme) return;
    setPendingKey(key);
    setFeedback(null);
    start(async () => {
      const res = await themeAction(key);
      if (res.auth === false) {
        window.location.href = "/kirish";
        return;
      }
      if (res.ok) setTheme(key);
      setFeedback({ tone: res.ok ? "success" : "error", text: res.message });
      setPendingKey(null);
    });
  };

  return (
    <Section icon={Palette} title="Profil dizayni">
      {isVip ? (
        <p className="-mt-2 mb-4 flex items-center gap-2 text-[13px] text-ink-2">
          <Crown className="size-4 text-[#c9a227]" /> VIP profil: dizaynni oʻzingiz tanlang. Har biri kunduzgi va tungi
          rejimga moslashadi.
        </p>
      ) : (
        <p className="-mt-2 mb-4 flex items-center gap-2 text-[13px] text-ink-2">
          <Lock className="size-4" /> Dizayn tanlash faqat <b className="text-ink">VIP</b> profillar uchun.
        </p>
      )}

      <div className={`grid gap-3 sm:grid-cols-2 ${isVip ? "" : "pointer-events-none opacity-55"}`}>
        {DESIGNS.map((d) => {
          const active = theme === d.key;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => choose(d.key)}
              disabled={!isVip || saving}
              aria-pressed={active}
              className={`group overflow-hidden rounded-card border-2 bg-surface text-left transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 ${
                active ? "border-accent shadow-yw" : "border-line hover:border-line-strong"
              }`}
            >
              <div className="grid h-[112px] grid-cols-2">
                <MiniProfile c={d.light} photo={photo} name={name} mono={d.key !== "default"} mode="Kunduz" />
                <MiniProfile c={d.dark} photo={photo} name={name} mono={d.key !== "default"} mode="Tun" />
              </div>
              <div className="flex items-center gap-2 border-t border-line px-3.5 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{d.label}</span>
                  <span className="block truncate text-[12px] text-ink-3">{d.hint}</span>
                </span>
                {pendingKey === d.key ? (
                  <Loader2 className="size-[18px] animate-spin text-accent-text" />
                ) : active ? (
                  <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-fg">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {feedback ? (
        <p className={`mt-3 text-[13px] ${feedback.tone === "error" ? "text-danger" : "text-success"}`}>
          {feedback.text}{" "}
          {feedback.tone === "success" ? (
            <a href={`/yoshlar/${slug}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              Koʻrish
            </a>
          ) : null}
        </p>
      ) : null}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Rasm                                                               */
/* ------------------------------------------------------------------ */

function PhotoCard({ slug, initial, name,onStage }: { slug: string; initial: string | null; name: string;onStage:(photo:{path:string;whitePath:string})=>void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState(initial);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    preloadBackgroundModel("fast");
  }, []);

  const send = async (blob: Blob, variant: "portrait" | "white") => {
    const signed = await photoUploadAction(blob.type, blob.size, variant);
    if (!signed.ok) throw new Error(signed.message);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Sayt sozlamalari toʻliq emas.");
    const { error } = await createClient(url, key, { auth: { persistSession: false } })
      .storage.from("portraits")
      .uploadToSignedUrl(signed.path, signed.uploadToken, blob, { contentType: blob.type });
    if (error) throw new Error("Rasm yuklanmadi. Qayta urinib koʻring.");
    return signed.path;
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFeedback({ tone: "error", text: "Faqat PNG yoki JPG rasm yuklang." });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({ tone: "error", text: "Rasm hajmi 15 MB dan oshmasin." });
      return;
    }
    setBusy(true);
    try {
      setStatus("Fon olib tashlanmoqda…");
      const processed = await processPortrait(file, { removeBackground: true, quality: "fast", onStatus: setStatus });
      setStatus("Yuklanmoqda…");
      const [portraitPath, whitePath] = await Promise.all([send(processed.cutout, "portrait"), send(processed.white, "white")]);
      onStage({path:portraitPath,whitePath});
      setPhoto(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portraits/${portraitPath}`);
      setFeedback({tone:"success",text:"Rasm tayyor. Profil maʼlumotlari bilan birga «Saqlash» tugmasini bosing."});
    } catch (e) {
      setFeedback({ tone: "error", text: e instanceof Error ? e.message : "Rasm yuklanmadi." });
    } finally {
      setBusy(false);
      setStatus("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-yw-sm">
      <p className="text-[15px] font-bold text-ink">Profil rasmi</p>
      <div className="yw-checker relative mt-4 aspect-[4/5] overflow-hidden rounded-[14px] border border-line">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={name} className="size-full object-contain" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-[13px] text-ink-3">Rasm yoʻq</span>
        )}
        {busy ? (
          <span className="absolute inset-0 grid place-items-center bg-surface/80 px-4 text-center backdrop-blur-sm">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <Loader2 className="size-5 animate-spin text-accent-text" /> {status || "Yuklanmoqda…"}
            </span>
          </span>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-line bg-surface text-[14px] font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-[18px] animate-spin" /> : <ImageUp className="size-[18px]" />}
        Rasmni almashtirish
      </button>
      <p className="mt-2 text-[12px] leading-relaxed text-ink-3">PNG yoki JPG. Foni avtomatik olib tashlanadi.</p>
      {feedback ? (
        <p className={`mt-2 text-[12.5px] ${feedback.tone === "error" ? "text-danger" : "text-success"}`}>{feedback.text}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Kichik komponentlar                                                */
/* ------------------------------------------------------------------ */

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-panel border border-line bg-surface p-5 shadow-yw-sm sm:p-7">
      <h2 className="flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.01em] text-ink">
        <span className="grid size-9 place-items-center rounded-[10px] bg-accent-soft text-accent-soft-fg">
          <Icon className="size-[18px]" strokeWidth={1.9} />
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className={LABEL}>{label}</span>
      {children}
    </label>
  );
}

function YearInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      value={value}
      inputMode="numeric"
      maxLength={4}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      className={INPUT}
    />
  );
}

function ListEditor<T extends Record<string, string>>({
  items,
  onChange,
  blank,
  addLabel,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  addLabel: string;
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  return (
    <div className="grid gap-3">
      {items.length === 0 ? <p className="text-[13px] text-ink-3">Hozircha qoʻshilmagan.</p> : null}
      {items.map((item, index) => (
        <div key={index} className="relative rounded-card border border-line bg-surface-2 p-4 pr-12">
          <span className="absolute left-4 top-0 -translate-y-1/2 rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-fg">
            {index + 1}
          </span>
          {render(item, (patch) => {
            const next = [...items];
            next[index] = { ...item, ...patch };
            onChange(next);
          })}
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            aria-label="Oʻchirish"
            className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      {items.length < 20 ? (
        <button
          type="button"
          onClick={() => onChange([...items, blank])}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-dashed border-line-strong bg-surface text-[14px] font-semibold text-ink transition-colors hover:bg-surface-hover"
        >
          <Plus className="size-[18px]" /> {addLabel}
        </button>
      ) : null}
    </div>
  );
}
