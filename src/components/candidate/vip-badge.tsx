import { Crown } from "lucide-react";

export function VipBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span aria-label="VIP profil" className={`inline-flex shrink-0 items-center rounded-full border border-amber-500/40 bg-amber-100 font-bold leading-none tracking-wide text-amber-900 dark:border-amber-400/40 dark:bg-amber-950 dark:text-amber-200 ${compact ? "gap-0.5 px-1.5 py-0.5 text-[9px]" : "gap-1 px-2.5 py-1 text-[11px]"}`}>
      <Crown aria-hidden className={compact ? "size-2.5" : "size-3.5"} strokeWidth={2} />
      VIP
    </span>
  );
}
