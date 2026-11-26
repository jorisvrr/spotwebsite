import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const questions: { q: string; a: ReactNode }[] = [
  {
    q: "Wat is SPOT?",
    a: "SPOT is een app waarmee je problemen in de openbare ruimte meldt, zoals een kapotte lantaarnpaal of een losliggende stoeptegel. Je maakt een foto, kiest wat er aan de hand is, voegt je locatie en een korte toelichting toe en controleert je melding voordat je die verstuurt. Daarna volg je de status. Gemeenten bekijken en behandelen de meldingen in een eigen omgeving.",
  },
  {
    q: "Is SPOT gratis?",
    a: "Ja. SPOT kost niets. Om meldingen te plaatsen en te volgen maak je een account aan met je naam en e-mailadres.",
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
    a: "Ja. Open SPOT in je browser, log in en maak direct een melding. Installeren geeft SPOT een eigen pictogram en een eigen venster, maar de functies zijn hetzelfde.",
  },
  {
    q: "Wat kan ik melden?",
    a: "Problemen in de openbare ruimte, zoals een kapotte lantaarnpaal, een losliggende stoeptegel, een volle afvalbak of een overhangende tak.",
  },
  {
    q: "Wat gebeurt er met mijn melding?",
    a: "SPOT deelt je melding met medewerkers van de gemeente waar het probleem is. Welke gemeente dat is, volgt uit de locatie van de melding, niet uit je woonadres. In SPOT volg je de status van je melding. Andere bewoners zien op de kaart alleen het soort probleem, de straat en de status, zonder je naam, foto of toelichting. Is er sprake van een gevaarlijke situatie, neem dan ook rechtstreeks contact op met je gemeente.",
  },
  {
    q: "Waarom vraagt SPOT toegang tot mijn locatie of camera?",
    a: "Met je camera maak je een foto van het probleem. Je kunt ook een bestaande foto kiezen. Je locatie gebruikt SPOT om vast te leggen waar het probleem is en bij welke gemeente de melding hoort. SPOT vraagt je locatie alleen als je daar zelf voor kiest. PDOK, de geodienst van de Nederlandse overheid, zet de locatie om in een adres.",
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
