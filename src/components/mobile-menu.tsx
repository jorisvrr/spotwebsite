"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { navigation, spotApp } from "@/config/spot";

/** Disclosure menu for small screens. Closes after choosing a link, on Escape and on outside click. */
export function MobileMenu() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const menu = ref.current;
      if (!menu?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        menu.open = false;
        menu.querySelector("summary")?.focus();
        return;
      }
      if (!menu.contains(event.target as Node)) menu.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const closeMenu = () => {
    if (ref.current) ref.current.open = false;
  };

  return (
    <details ref={ref} className="relative ml-auto md:hidden" data-testid="mobile-menu">
      <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-ink hover:bg-page [&::-webkit-details-marker]:hidden">
        <Menu className="size-5" aria-hidden="true" />
        <span className="sr-only">Menu</span>
      </summary>
      <ul className="absolute right-0 top-12 z-20 w-56 rounded-2xl border border-line bg-surface p-2 shadow-[0_8px_24px_rgba(27,34,48,0.08)]">
        {navigation.map((item) => (
          <li key={item.href}>
            <Link href={item.href} onClick={closeMenu} className="block rounded-lg px-3 py-2.5 text-[15px] text-ink hover:bg-page">
              {item.label}
            </Link>
          </li>
        ))}
        <li className="mt-1 border-t border-line pt-1">
          <a href={spotApp.url} className="flex items-center gap-1 rounded-lg px-3 py-2.5 text-[15px] text-ink hover:bg-page">
            Open SPOT
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </details>
  );
}
