"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { BottomNav } from "./bottom-nav";
import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";
import { KirishIcon } from "@/components/kabinet-icon";
import { ThemeToggle } from "@/components/theme";
import { navigation } from "@/lib/site";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [member,setMember]=useState<{name:string;photo:string|null}|null>(null);
  useEffect(()=>{let live=true;fetch("/api/member",{cache:"no-store"}).then(r=>r.json()).then(value=>{if(live)setMember(value);}).catch(()=>{});return()=>{live=false};},[pathname]);
  const [searchOpen, setSearchOpen] = useState(false);

  // "/" tugmasi bilan qidiruvni ochish.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-accent-fg"
      >
        Asosiy kontentga oʻtish
      </a>

      {/* viewport-fit=cover bilan sahifa status-bar ostiga ham yoyiladi —
          sarlavha xavfsiz hududdan pastda boshlanadi. */}
      <header className="bg-bg pt-[env(safe-area-inset-top)]">
        <div className="yw-container flex h-20 items-center gap-4">
          <Logo priority />

          <nav
            aria-label="Asosiy menyu"
            className="ml-auto hidden lg:flex lg:items-center lg:gap-3 xl:gap-6"
          >
            {navigation.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap py-1 text-[14px] transition-colors ${
                    active
                      ? "font-semibold text-accent-text"
                      : "font-medium text-ink hover:text-accent-text"
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute -bottom-2.5 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-full bg-accent-text"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5 lg:ml-6 lg:gap-2 xl:ml-8">
            {/* Kecha/kunduz rejimi qidiruv yonida — barcha ekran o'lchamlarida. */}
            <ThemeToggle className="shrink-0" />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Qidirish"
              className="grid size-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-surface-hover"
            >
              <Search className="size-[19px]" strokeWidth={1.9} />
            </button>

            {/* Nomzod kabineti: telefonda — belgi, kompyuterda — «Kirish» tugmasi. */}
            <Link
              href={member?"/kabinet":"/kirish"}
              aria-label={member?"Shaxsiy kabinet":"Kirish"}
              aria-current={isActive(pathname, "/kirish") || isActive(pathname, "/kabinet") ? "page" : undefined}
              className="group ml-0.5 inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-2.5 text-[13.5px] font-semibold text-accent-fg shadow-yw-sm transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.97] sm:px-4 lg:h-10 lg:px-5"
            >
              {member?.photo?<img src={member.photo} alt="" className="size-7 rounded-full object-cover"/>:<KirishIcon className="size-[18px]"/>}
              <span className={member?"max-w-[100px] truncate":"hidden sm:inline"}>{member?member.name.split(" ")[0]:"Kirish"}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobil navigatsiya — burger menyu o'rniga ekran pastidagi panel. */}
      <BottomNav />

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
