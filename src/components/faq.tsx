import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const questions: { q: string; a: ReactNode }[] = [
  {
    q: "Wat is SPOT?",
    a: "SPOT is een app waarmee je problemen in de openbare ruimte meldt, zoals een kapotte lantaarnpaal of een losliggende stoeptegel. Je maakt een foto, kiest wat er aan de hand is, voegt je locatie en een korte toelichting toe en controleert je melding voordat je die verstuurt. SPOT is een prototype in ontwikkeling.",
  },
  {
    q: "Is SPOT gratis?",
    a: "Ja. SPOT kost niets en je hebt geen account nodig.",
  },
  {
    q: "Op welke apparaten werkt SPOT?",
    a: "SPOT werkt in een actuele browser op iPhone, iPad, Android, Windows, Mac en Linux. Als app installeren kan met Safari op iPhone, iPad en Mac, en met Chrome of Edge op Android, Windows, Mac en Linux.",
  },
  {
    q: "Hoe installeer ik SPOT?",
    a: (
      <>
        Kies je apparaat op de <Link href="/download" className="text-link">installatiepagina</Link>. Je zet SPOT via je browser
        op je beginscherm, in je Dock of in je Startmenu. Een appstore of installatiebestand is niet nodig.
      </>
    ),
  },
  {
    q: "Kan ik SPOT gebruiken zonder installatie?",
    a: "Ja. Open SPOT in je browser en maak direct een melding. Installeren geeft SPOT een eigen pictogram en een eigen venster, maar de functies zijn hetzelfde.",
  },
  {
    q: "Wat kan ik melden?",
    a: "In deze versie kies je uit vier soorten problemen: een kapotte lantaarnpaal, een losliggende stoeptegel, een volle afvalbak of een overhangende tak.",
  },
  {
    q: "Wat gebeurt er met mijn melding?",
    a: "In de huidige versie wordt je melding alleen op je eigen apparaat bewaard. SPOT is nog niet gekoppeld aan een gemeente, dus je melding wordt niet automatisch doorgestuurd. Is er sprake van een gevaarlijke situatie, neem dan rechtstreeks contact op met je gemeente.",
  },
  {
    q: "Waarom vraagt SPOT toegang tot mijn locatie of camera?",
    a: "Met je camera maak je een foto van het probleem. Je kunt ook een bestaande foto kiezen. Je locatie gebruikt SPOT om vast te leggen waar het probleem is. Je kunt ook zelf een adres opzoeken. Adressen worden opgezocht via PDOK, de geodienst van de Nederlandse overheid. Geef je geen toestemming, dan kun je SPOT nog steeds gebruiken.",
  },
];

export function Faq() {
  return (
    <div className="faq-list border-t border-line">
      {questions.map(({ q, a }) => (
        <details key={q} name="faq" className="faq-item group border-b border-line">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[17px] font-medium text-ink transition-colors hover:text-navy-hover">
            {q}
            <ChevronDown className="faq-chevron size-5 shrink-0 text-muted transition-transform duration-200" aria-hidden="true" />
          </summary>
          <p className="max-w-[680px] pb-6 text-[16px] leading-relaxed text-body">{a}</p>
        </details>
      ))}
    </div>
  );
}
