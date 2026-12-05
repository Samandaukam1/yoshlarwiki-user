"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { memberAction } from "@/app/kabinet/member-actions";
export function LikeButton({
  target,
  id,
}: {
  target: "profile" | "article";
  id: string | number;
}) {
  const [data, setData] = useState({
      count: null as number | null,
      liked: false,
      authenticated: false,
    }),
    [message, setMessage] = useState(""),
    [busy, start] = useTransition();
  useEffect(() => {
    let active = true;
    fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target, id, action: "metrics" }),
    })
      .then((r) => r.json())
      .then((r) => {
        if (active && r.ok) setData(r);
      })
      .catch(() => {
        if (active) setMessage("Like sonini yuklab boʻlmadi.");
      });
    return () => {
      active = false;
    };
  }, [target, id]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        disabled={busy}
        onClick={() => {
          if (!data.authenticated) {
            setMessage("Like qoʻyish uchun hisobingizga kiring.");
            return;
          }
          start(async () => {
            const result = await memberAction("like", { target, id });
            if (result.ok)
              setData({
                ...data,
                liked: !!result.liked,
                count: result.count ?? data.count,
              });
            else setMessage(result.message);
          });
        }}
        aria-pressed={data.liked}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm"
      >
        <Heart
          className={`size-4 ${data.liked ? "fill-red-500 text-red-500" : ""}`}
        />
        {data.count ?? "—"} Like
      </button>
      {message ? (
        <p role="status" className="text-sm">
          {message}{" "}
          {!data.authenticated ? (
            <Link href="/kirish" className="text-accent-text">
              Kirish
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
export function ArticleView({ id }: { id: number }) {
  useEffect(() => {
    void fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "article", id, action: "view" }),
    });
  }, [id]);
  return null;
}
