"use client";

import { useEffect } from "react";

/**
 * VIP dizaynni <html> ga ham yozadi. Zamonaviy brauzerlar dizaynni CSS :has()
 * orqali birinchi chizishdayoq oladi; :has() ni bilmaydigan eski brauzerlar
 * uchun shu atribut ishlaydi. Sahifadan chiqilganda atribut olib tashlanadi.
 */
export function VipThemeSetter({ theme }: { theme: string }) {
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-vip-theme", theme);
    return () => html.removeAttribute("data-vip-theme");
  }, [theme]);
  return null;
}
