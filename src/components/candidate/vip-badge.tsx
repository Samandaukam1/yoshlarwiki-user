import { Crown } from "lucide-react";

export function VipBadge() {
  return (
    <span aria-label="VIP profil" className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/40 bg-amber-100 px-2.5 py-1 text-[11px] font-bold leading-none tracking-wide text-amber-900 dark:border-amber-400/40 dark:bg-amber-950 dark:text-amber-200">
      <Crown aria-hidden className="size-3.5" strokeWidth={2} />
      VIP
    </span>
  );
}
