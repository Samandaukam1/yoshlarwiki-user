"use client";
import { formatMemberDate } from "@/lib/format";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { createClient } from "@supabase/supabase-js";
import { KabinetEditor, DesignPicker } from "./editor";
import { memberAction } from "./member-actions";
import { logoutAction } from "../kirish/actions";
import type { KabinetView } from "@/lib/kabinet";
import type { MemberDashboard } from "@/lib/member-types";
const BUTTON =
  "inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg disabled:opacity-50";
const INPUT =
  "mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink";
const CARD = "rounded-panel border border-line bg-surface p-5 sm:p-7";
const MENU = [
  ["profile", "Mening profilim"],
  ["edit", "Profilni tahrirlash"],
  ["membership", "Aʼzolik muddati"],
  ["vip", "VIP aʼzolik"],
  ["articles", "Mening maqolalarim"],
  ["favorites", "Yoqtirganlarim"],
  ["certificate", "Mening sertifikatim"],
  ["design", "Mening dizaynim"],
  ["stats", "Mening statistikam"],
  ["notifications", "Bildirishnomalar"],
  ["settings", "Hisob sozlamalari"],
];
const remaining = (until: string | null) =>
  until
    ? Math.max(0, Math.ceil((Date.parse(until) - Date.now()) / 86400000))
    : 0;
export function MemberPortal({
  data,
  dashboard: d,
  initial = "profile",
}: {
  data: KabinetView;
  dashboard: MemberDashboard;
  initial?: string;
}) {
  const [section, setSection] = useState(typeof initial === "string" && MENU.some(([id])=>id===initial)?initial:"profile"),
    [notice, setNotice] = useState(""),
    [busy, start] = useTransition();
  const vip = d.profile.is_vip && remaining(d.profile.vip_until) > 0;
  const editDays = d.profile.last_self_edit_at
    ? remaining(
        new Date(
          Date.parse(d.profile.last_self_edit_at) + 30 * 86400000,
        ).toISOString(),
      )
    : 0;
  const contact = (label = "Administratorga murojaat qilish") =>
    d.contact ? (
      <a
        href={d.contact}
        target="_blank"
        rel="noopener noreferrer"
        className={BUTTON}
      >
        {label}
      </a>
    ) : (
      <p className="text-sm text-ink-3">
        Administrator Telegram manzilini hali belgilamagan.
      </p>
    );
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-ink">Shaxsiy kabinet</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          className={`${CARD} flex flex-wrap gap-2 lg:flex-col`}
          aria-label="Shaxsiy kabinet"
        >
          {MENU.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSection(id);
                setNotice("");
              }}
              aria-current={section === id ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-left text-sm ${section === id ? "bg-accent-soft font-semibold text-accent-text" : "text-ink-2 hover:bg-surface-hover"}`}
            >
              {label}
            </button>
          ))}
          <form action={logoutAction}>
            <button className="px-3 py-2 text-sm text-danger">Chiqish</button>
          </form>
        </nav>
        <div className="min-w-0 space-y-5">
          {notice ? (
            <p role="status" className={CARD}>
              {notice}
            </p>
          ) : null}
          {section === "profile" ? (
            <section className={CARD}>
              <h2 className="text-2xl font-bold">{d.profile.full_name}</h2>
              {d.profile.portrait_url ? (
                <img
                  src={d.profile.portrait_url}
                  alt={d.profile.full_name}
                  className="my-5 max-h-72 rounded-xl"
                />
              ) : null}
              <Link className={BUTTON} href={`/yoshlar/${d.profile.slug}`}>
                Mening profilimni koʻrish
              </Link>
            </section>
          ) : null}
          {section === "edit" ? (
            vip && editDays === 0 ? (
              <KabinetEditor
                data={data}
                onSaved={(message) => {
                  setNotice(message);
                  setSection("profile");
                }}
              />
            ) : (
              <section className={CARD}>
                <h2 className="text-xl font-bold">Profilni tahrirlash</h2>
                <p className="my-4">
                  {vip
                    ? `Keyingi tahrirlashgacha ${editDays} kun qoldi.`
                    : "Profilni tahrirlash faqat faol VIP aʼzolar uchun. Har 30 kunda bir marta."}
                </p>
                {contact("VIP aʼzolik olish")}
              </section>
            )
          ) : null}
          {section === "membership" ? (
            <section className={CARD}>
              <h2 className="text-xl font-bold">Aʼzolik muddati</h2>
              <dl className="my-5 space-y-2">
                <dt>
                  Boshlangan sana: {formatMemberDate(d.account.started_at)}
                </dt>
                <dt>Tugash sanasi: {formatMemberDate(d.account.expires_at)}</dt>
                <dt>Qolgan muddat: {remaining(d.account.expires_at)} kun</dt>
                <dt>Hisob holati: Faol</dt>
              </dl>
              {contact("Aʼzolikni 1 yilga uzaytirish")}
            </section>
          ) : null}
          {section === "vip" ? (
            <section className={CARD}>
              <h2 className="text-xl font-bold">
                VIP aʼzolik — {vip ? "Faol" : "Faol emas"}
              </h2>
              <ul className="my-4 list-disc space-y-2 pl-5">
                <li>Maxsus VIP belgisi</li>
                <li>Har 30 kunda profilni tahrirlash</li>
                <li>Maqola yuborish</li>
                <li>Maxsus VIP profil dizayni</li>
              </ul>
              <p>Boshlangan: {formatMemberDate(d.profile.vip_started_at)}</p>
              <p>Tugashi: {formatMemberDate(d.profile.vip_until)}</p>
              <p className="mb-5">
                Qolgan: {remaining(d.profile.vip_until)} kun
              </p>
              {contact(vip ? "VIP muddatini uzaytirish" : "VIP aʼzolik olish")}
              {vip ? (
                <div className="mt-6">
                  <DesignPicker
                    isVip={vip}
                    initial={data.vipTheme}
                    slug={data.slug}
                    photo={data.portraitUrl}
                    name={data.profile.full_name}
                  />
                </div>
              ) : null}
            </section>
          ) : null}
          {section === "articles" ? (
            <section className={CARD}>
              <h2 className="text-xl font-bold">Mening maqolalarim</h2>
              {vip ? (
                <ArticleComposer />
              ) : (
                <p className="my-4">
                  Yangi maqola yuborish uchun faol VIP kerak.
                </p>
              )}
              <ul className="mt-5 divide-y divide-line">
                {d.articles.map((a) => (
                  <li key={a.id} className="space-y-1 py-4">
                    <strong>{a.title}</strong>
                    <p className="text-sm text-ink-2">
                      {{
                        pending: "Tasdiqlanishi kutilmoqda",
                        published: "Nashr etilgan",
                        rejected: "Rad etilgan",
                        archived: "Arxivlangan",
                      }[a.status] || a.status}
                    </p>
                    {a.rejection_reason ? <p>{a.rejection_reason}</p> : null}
                    {a.status === "published" ? (
                      <Link
                        className="text-accent-text"
                        href={`/maqola/${a.id}`}
                      >
                        {a.view_count} koʻrish · {a.like_count ?? 0} Like ·
                        Oʻqish
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {section === "favorites" ? (
            <section className={CARD}>
              <h2 className="mb-4 text-xl font-bold">Yoqtirganlarim</h2>
              <ul className="space-y-3">
                {d.favorites.profiles.map((p) => (
                  <li key={p.id}>
                    <Link href={`/yoshlar/${p.slug}`}>{p.full_name}</Link>
                  </li>
                ))}
                {d.favorites.articles.map((a) => (
                  <li key={a.id}>
                    <Link href={`/maqola/${a.id}`}>{a.title}</Link>
                  </li>
                ))}
              </ul>
              {!d.favorites.profiles.length && !d.favorites.articles.length ? (
                <p>Hali Like qoʻymagansiz.</p>
              ) : null}
            </section>
          ) : null}
          {section === "certificate" ? (
            <section className={CARD}>
              <h2 className="mb-4 text-xl font-bold">Mening sertifikatim</h2>
              {d.certificates.length ? (
                d.certificates.map((c) => (
                  <div key={c.code} className="mb-4 flex flex-wrap gap-3">
                    <Link className={BUTTON} href={`/sertifikat/${c.code}`}>
                      {c.code} — Koʻrish
                    </Link>
                    <a
                      className={BUTTON}
                      href={`/sertifikat/${c.code}/pdf`}
                      download
                    >
                      PDF yuklab olish
                    </a>
                  </div>
                ))
              ) : (
                <p>Sertifikat hali berilmagan.</p>
              )}
            </section>
          ) : null}
          {section === "design" ? (
            <section className={CARD}>
              <h2 className="mb-4 text-xl font-bold">Mening dizaynim</h2>
              {d.profile.post_image_url ? (
                <>
                  <img
                    src={d.profile.post_image_url}
                    alt="Individual dizayn"
                    className="mb-5 w-full max-w-xl rounded-xl"
                  />
                  <a
                    className={BUTTON}
                    href={d.profile.post_image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                  >
                    Yuqori sifatda yuklab olish
                  </a>{" "}
                  <button
                    className={BUTTON}
                    onClick={async () => {
                      try {
                        if (navigator.share)
                          await navigator.share({
                            url: d.profile.post_image_url!,
                          });
                        else {
                          await navigator.clipboard.writeText(
                            d.profile.post_image_url!,
                          );
                          setNotice("Havola nusxalandi.");
                        }
                      } catch {
                        setNotice("Ulashish bekor qilindi.");
                      }
                    }}
                  >
                    Ulashish
                  </button>
                </>
              ) : (
                <p>Dizayn hali tayyorlanmagan.</p>
              )}
            </section>
          ) : null}
          {section === "stats" ? (
            <section className={CARD}>
              <h2 className="mb-4 text-xl font-bold">Mening statistikam</h2>
              <dl className="space-y-3">
                <dt>Jami koʻrishlar: {d.profile.view_count}</dt>
                <dt>Like soni: {d.stats.likes}</dt>
                <dt>Nashr etilgan maqolalar: {d.stats.articles}</dt>
                <dt>Umumiy reyting: {d.stats.rank}-oʻrin</dt>
              </dl>
            </section>
          ) : null}
          {section === "notifications" ? (
            <section className={CARD}>
              <h2 className="mb-4 text-xl font-bold">Bildirishnomalar</h2>
              <ul className="divide-y divide-line">
                {d.notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`space-y-2 py-3 ${!n.read_at ? "font-semibold" : "text-ink-3"}`}
                  >
                    <p>{n.title}</p>
                    <p className="text-xs">
                      {formatMemberDate(n.created_at)} ·{" "}
                      {n.read_at ? "Oʻqilgan" : "Oʻqilmagan"}
                    </p>
                    {n.href ? (
                      <Link className="text-accent-text" href={n.href}>
                        Ochish
                      </Link>
                    ) : null}
                    {!n.read_at ? (
                      <button
                        disabled={busy}
                        className="ml-3 text-sm"
                        onClick={() =>
                          start(async () => {
                            const res = await memberAction(
                              "notification-read",
                              { id: n.id },
                            );
                            setNotice(
                              res.ok ? "Oʻqilgan deb belgilandi." : res.message,
                            );
                          })
                        }
                      >
                        Oʻqildi
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {section === "settings" ? (
            <section className={CARD}>
              <h2 className="mb-5 text-xl font-bold">Hisob sozlamalari</h2>
              <p className="mb-5">
                Login: <strong>{d.account.login}</strong>
              </p>
              <form
                className="space-y-4"
                action={async (fd) => {
                  start(async () => {
                    const res = await memberAction(
                      "account-settings",
                      Object.fromEntries(fd.entries()),
                    );
                    setNotice(
                      res.ok ? res.message || "Saqlandi." : res.message,
                    );
                    if (res.ok && res.reauth) location.href = "/kirish";
                  });
                }}
              >
                <label className="block">
                  Hozirgi parol
                  <input
                    name="current_password"
                    type="password"
                    required
                    className={INPUT}
                  />
                </label>
                <label className="block">
                  Yangi parol
                  <input
                    name="password"
                    type="password"
                    minLength={6}
                    maxLength={64}
                    className={INPUT}
                  />
                </label>
                <label className="block">
                  Telefon raqami
                  <input name="phone" type="tel" className={INPUT} />
                </label>
                <button disabled={busy} className={BUTTON}>
                  Saqlash
                </button>
              </form>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
function ArticleComposer() {
  const [open, setOpen] = useState(false),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [content, setContent] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const format = (before: string, after = "") => {
    const el = ref.current;
    if (!el) return;
    setContent(
      content.slice(0, el.selectionStart) +
        before +
        content.slice(el.selectionStart, el.selectionEnd) +
        after +
        content.slice(el.selectionEnd),
    );
    el.focus();
  };
  return (
    <>
      <button onClick={() => setOpen(!open)} className={`${BUTTON} my-4`}>
        Yangi maqola
      </button>
      {open ? (
        <form
          className="space-y-4"
          action={async (fd) => {
            setBusy(true);
            setMessage("");
            try {
              const file = fd.get("image") as File;
              if (!file?.size) throw Error("PNG/JPG rasm tanlang.");
              const signed = await memberAction("article-upload", {
                mime: file.type,
                size: file.size,
              });
              if (
                !signed.ok ||
                !signed.path ||
                !signed.uploadToken ||
                !signed.url
              )
                throw Error(
                  signed.message || "Rasm yuklashni boshlab boʻlmadi.",
                );
              const url = process.env.NEXT_PUBLIC_SUPABASE_URL!,
                key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
              const { error } = await createClient(url, key)
                .storage.from("portraits")
                .uploadToSignedUrl(signed.path, signed.uploadToken, file, {
                  contentType: file.type,
                });
              if (error) throw Error("Rasm yuklanmadi.");
              const result = await memberAction("article-submit", {
                title: fd.get("title"),
                summary: fd.get("summary"),
                content,
                image_url: signed.url,
              });
              setMessage(result.message || "Yuborildi.");
              if (result.ok) setOpen(false);
            } catch (e) {
              setMessage(e instanceof Error ? e.message : "Yuborilmadi.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="block">
            Sarlavha
            <input
              name="title"
              required
              minLength={3}
              maxLength={250}
              className={INPUT}
            />
          </label>
          <label className="block">
            Maqola rasmi
            <input
              name="image"
              type="file"
              accept="image/png,image/jpeg"
              required
              className={INPUT}
            />
          </label>
          <label className="block">
            Qisqacha mazmun
            <textarea name="summary" maxLength={1500} className={INPUT} />
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              ["Qalin", "**", "**"],
              ["Kursiv", "*", "*"],
              ["Sarlavha", "\n\n## ", ""],
              ["Abzas", "\n\n", ""],
              ["Roʻyxat", "\n\n- ", ""],
            ].map(([label, before, after]) => (
              <button
                key={label}
                type="button"
                onClick={() => format(before, after)}
                className="rounded-lg border border-line px-3 py-1 text-sm"
              >
                {label}
              </button>
            ))}
          </div>
          <label className="block">
            Asosiy matn
            <textarea
              ref={ref}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              required
              minLength={20}
              maxLength={100000}
              className={INPUT}
            />
          </label>
          <button disabled={busy} className={BUTTON}>
            {busy ? "Tekshirilmoqda…" : "Tasdiqlash uchun yuborish"}
          </button>
        </form>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
    </>
  );
}
