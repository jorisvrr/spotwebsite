import type { Metadata } from "next";
import { headers } from "next/headers";
import { InstallGuide } from "@/components/install-guide";
import { spotApp } from "@/config/spot";
import { detect, parsePlatform } from "@/lib/platform";

export const metadata: Metadata = {
  title: "Installeer SPOT",
  description:
    "Gebruik SPOT als app op je telefoon, tablet of computer. Rechtstreeks vanuit je browser, zonder appstore. Stappen voor iPhone, iPad, Android, Windows, Mac en Linux.",
  alternates: { canonical: "/download" },
};

export default async function DownloadPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = parsePlatform(typeof params.platform === "string" ? params.platform : null);
  const userAgent = (await headers()).get("user-agent") ?? "";
  const detected = detect(userAgent);

  return (
    <>
      <section aria-labelledby="titel" className="container-spot pt-12 sm:pt-[52px]">
        <h1 id="titel" className="font-display text-[40px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[56px]">
          Installeer SPOT op jouw apparaat.
        </h1>
        <p className="mt-4 max-w-[640px] text-[18px] leading-snug sm:text-[20px]">
          Gebruik SPOT als app op je telefoon, tablet of computer. Rechtstreeks vanuit je browser, zonder appstore.
        </p>
      </section>

      <section aria-label="Installatie per apparaat" className="container-spot pt-10">
        <InstallGuide requested={requested} detected={detected} />
      </section>

      <section aria-labelledby="uitleg-titel" className="container-spot pt-24">
        <h2 id="uitleg-titel" className="font-display text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]">
          Goed om te weten.
        </h2>
        <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-12">
          <div>
            <h3 className="text-[17px] font-medium">App of snelkoppeling?</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Een geïnstalleerde webapp krijgt een eigen pictogram en opent in een eigen venster, zonder adresbalk. Een
              snelkoppeling of bladwijzer opent SPOT als gewoon tabblad in je browser. Kies daarom altijd voor installeren.
            </p>
          </div>
          <div>
            <h3 className="text-[17px] font-medium">Waarom via SPOT zelf?</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Je browser installeert alleen de site die je op dat moment open hebt. Daarom installeer je SPOT vanuit de
              SPOT-app zelf en niet vanaf deze website. Zo weet je ook zeker dat je de echte SPOT installeert.
            </p>
          </div>
          <div>
            <h3 className="text-[17px] font-medium">Liever niet installeren?</h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Dat hoeft niet. Je kunt SPOT ook gewoon in je browser gebruiken, met precies dezelfde functies.{" "}
              <a href={spotApp.url} className="text-link">
                Open SPOT in je browser
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
