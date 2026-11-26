import { ArrowRight } from "lucide-react";
import { Faq } from "@/components/faq";
import { InstallButton } from "@/components/install-button";
import { WalkthroughVideo } from "@/components/walkthrough-video";
import { spotApp } from "@/config/spot";

const meta = ["Gratis", "Geen account nodig", "iPhone, iPad, Android, Windows, Mac en Linux", "Zonder appstore"];

const flow = [
  {
    who: "Bewoner",
    text: "Ziet een probleem in de buurt en maakt er een foto van.",
  },
  {
    who: "SPOT",
    text: "Maakt er een complete melding van: foto, soort probleem, locatie en toelichting.",
  },
  {
    who: "Gemeente",
    text: "Kan meldingen beoordelen, bundelen en oppakken.",
    planned: true,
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
                {step.planned ? (
                  <span className="ml-auto rounded-full border border-line px-2 py-0.5 text-xs text-muted">Beoogd</span>
                ) : null}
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
            <h3 className="text-[17px] font-medium">Wat SPOT nu doet</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              De webapp begeleidt je stap voor stap: foto, soort probleem, toelichting, locatie en een laatste controle.
              Adressen komen uit PDOK, de geodienst van de Nederlandse overheid. Je meldingen worden op je eigen apparaat
              bewaard. Er is nog geen koppeling met een gemeente.
            </p>
          </div>
          <div>
            <h3 className="text-[17px] font-medium">Waar SPOT naartoe werkt</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Het SPOT-prototype voor gemeenten herkent mogelijke dubbele meldingen. Een nieuwe melding wordt vergeleken met
              eerdere meldingen binnen 50 meter, op foto en op omschrijving. Is de overeenkomst groot, dan komen de meldingen
              bij hetzelfde probleem. Bij twijfel beslist een medewerker. Zo ziet een gemeente in één oogopslag wat er in een
              buurt speelt.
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
