import type { SVGProps } from "react";

/**
 * «Kirish» belgisi — sayt uslubidagi o'ziga xos SVG: profil kartochkasi
 * ichiga kiruvchi o'q. `currentColor` bilan — sayt rangidan oladi.
 */
export function KirishIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {/* eshik / karta */}
      <path d="M13.5 3.75h3.75A2.75 2.75 0 0 1 20 6.5v11a2.75 2.75 0 0 1-2.75 2.75H13.5" />
      {/* kirayotgan o'q */}
      <path d="M3.75 12h10.5" />
      <path d="m10.5 8 4 4-4 4" />
      {/* yulduzcha — YoshlarWiki uchquni */}
      <path d="M17 9.6v.01" strokeWidth={2.6} />
    </svg>
  );
}

/** Kabinet (profil) belgisi. */
export function KabinetIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="10" r="2.9" />
      <path d="M7.3 17.4c1-1.9 2.7-2.9 4.7-2.9s3.7 1 4.7 2.9" />
    </svg>
  );
}
