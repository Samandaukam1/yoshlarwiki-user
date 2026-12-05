"use client";
import { useState } from "react";
export function ShareArticle() {
  const [label, setLabel] = useState("Ulashish");
  return (
    <button
      className="rounded-full border border-line px-3 py-2 text-sm"
      onClick={async () => {
        try {
          if (navigator.share)
            await navigator.share({
              url: location.href,
              title: document.title,
            });
          else {
            await navigator.clipboard.writeText(location.href);
            setLabel("Havola nusxalandi");
          }
        } catch {
          setLabel("Qayta urinib koʻring");
        }
      }}
    >
      {label}
    </button>
  );
}
