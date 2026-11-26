import { ArrowRight } from "lucide-react";
import { Faq } from "@/components/faq";
import { InstallButton } from "@/components/install-button";
import { WalkthroughVideo } from "@/components/walkthrough-video";
import { spotApp } from "@/config/spot";

const meta = ["Gratis", "Volg de status van je melding", "iPhone, iPad, Android, Windows, Mac en Linux", "Zonder appstore"];

const flow = [
  {
    who: "Bewoner",
    text: "Ziet een probleem in de buurt, maakt er een foto van en volgt daarna de status.",
  },
  {
    who: "SPOT",
    text: "Maakt er een complete melding van: foto, soort probleem, locatie en toelichting.",
  },
  {
    who: "Gemeente",
    text: "Bekijkt en behandelt de meldingen uit de eigen gemeente in een aparte omgeving.",
  },
];

export default function Home() {
  return (
    <>
      {/* Sequences 1–3: one compact introduction. */}
      <section aria-labelledby="titel" className="container-spot pt-10 sm:pt-10">
        <h1
          id="titel"
          className="font-display text-[52px] leading-[1] font-semibold tracking-[-0.04em] sm:text-[64px]"
        >
          SPOT.
        </h1>
        <p className="mt-3 text-[19px] leading-snug text-ink sm:text-[21px]">
          Een betere buurt begint bij jou. <span className="text-body">Meld eenvoudig problemen in jouw omgeving.</span>
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-muted" data-testid="hero-meta">
          {meta.map((item, index) => (
            <span key={item}>
              {item}
              {index < meta.length - 1 ? <span aria-hidden="true">{"\u00a0\u00a0·\u00a0 "}</span> : null}
            </span>
          ))}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <InstallButton />
          <a href={spotApp.url} className="button button-secondary">
            Open in browser
          </a>
        </div>
      </section>

      <section id="hoe-het-werkt" aria-labelledby="hoe-titel" className="container-spot pt-12 sm:pt-11">
        <h2 id="hoe-titel" className="font-display text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]">
          Van probleem naar melding.
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed sm:text-[17px]">
          Maak een foto, voeg je locatie en omschrijving toe en verstuur je melding.
        </p>
        <div className="mt-4">
          <WalkthroughVideo />
        </div>
      </section>

      {/* Sequence 4: municipality collaboration. */}
      <section id="gemeenten" aria-labelledby="gemeenten-titel" className="container-spot pt-28">
        <h2 id="gemeenten-titel" className="font-display text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]">
          Bewoners en gemeenten, dichter bij elkaar.
        </h2>
        <p className="mt-3 max-w-[720px] text-[16px] leading-relaxed sm:text-[17px]">
          Een probleem melden moet net zo makkelijk zijn als het opmerken. SPOT geeft elke melding dezelfde vaste opbouw,
          zodat duidelijk is wat er aan de hand is en waar.
        </p>

        <ol className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line md:grid-cols-3">
          {flow.map((step, index) => (
            <li key={step.who} className="relative bg-surface p-6">
              <div className="flex items-center gap-2">
                <span className="text-sm tabular-nums text-muted">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="text-[17px] font-medium">{step.who}</h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed">{step.text}</p>
              {index < flow.length - 1 ? (
                <ArrowRight
                  className="absolute right-[-11px] top-1/2 z-10 hidden size-[22px] -translate-y-1/2 rounded-full border border-line bg-surface p-1 text-muted md:block"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <h3 className="text-[17px] font-medium">De juiste gemeente</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Een melding gaat alleen naar medewerkers van de gemeente waar het probleem is. Die gemeente volgt uit de
              locatie van de melding, niet uit je woonadres. Gemeentemedewerkers loggen in met een eigen account en zien
              alleen meldingen uit hun eigen gemeente. Andere bewoners zien op de kaart alleen het soort probleem, de straat
              en de status.
            </p>
          </div>
          <div>
            <h3 className="text-[17px] font-medium">Dubbele meldingen herkennen</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              SPOT vergelijkt elke nieuwe melding met meldingen binnen 50 meter. Foto’s worden daarbij op de server
              vergeleken aan de hand van een bestands- en beeldhash, zonder AI-beeldherkenning. Zo herkent SPOT meldingen
              over hetzelfde probleem en houdt een gemeente overzicht over wat er in een buurt speelt.
            </p>
          </div>
        </div>
      </section>

      {/* Sequence 5: FAQ. */}
      <section id="faq" aria-labelledby="faq-titel" className="container-spot pt-28">
        <h2 id="faq-titel" className="font-display text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]">
          Veelgestelde vragen.
        </h2>
        <div className="mt-8">
          <Faq />
        </div>
      </section>
    </>
  );
}
