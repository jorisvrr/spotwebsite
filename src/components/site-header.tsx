import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { navigation, spotApp } from "@/config/spot";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <header className="container-spot pt-4">
      {/* The bar is 16px wider than the content column on each side so the logo lines up with the text below. */}
      <nav
        aria-label="Hoofdnavigatie"
        className="flex h-[52px] items-center gap-6 rounded-2xl border border-line/70 bg-surface/80 px-4 shadow-[0_1px_2px_rgba(27,34,48,0.04)] backdrop-blur sm:-mx-4"
      >
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="rounded-lg px-3 py-2 text-[15px] text-body transition-colors hover:bg-page hover:text-ink"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={spotApp.url}
          className="ml-auto hidden items-center gap-1 rounded-lg px-3 py-2 text-[15px] text-body transition-colors hover:bg-page hover:text-ink md:inline-flex"
        >
          Open SPOT
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>

        <MobileMenu />
      </nav>
    </header>
  );
}
