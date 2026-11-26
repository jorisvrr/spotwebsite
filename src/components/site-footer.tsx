import Link from "next/link";
import { navigation, site, spotApp } from "@/config/spot";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="container-spot mt-28 pb-12">
      <div className="flex flex-col gap-8 border-t border-line pt-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo height={24} />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Meld problemen in je buurt en volg wat ermee gebeurt.
          </p>
        </div>
        <nav aria-label="Voettekst" className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-sm sm:grid-cols-[auto_auto]">
          <ul className="space-y-2.5">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-body hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-2.5">
            <li>
              <a href={spotApp.url} className="text-body hover:text-ink">Open SPOT</a>
            </li>
            <li>
              <a href={spotApp.registerUrl} className="text-body hover:text-ink">Account aanmaken</a>
            </li>
            <li>
              <a href={spotApp.privacyUrl} className="text-body hover:text-ink">Privacy</a>
            </li>
            <li>
              <a href={site.repository} className="text-body hover:text-ink">Broncode website</a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mt-10 text-xs text-muted">© {new Date().getFullYear()} SPOT</p>
    </footer>
  );
}
