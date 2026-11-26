"use client";

import { ArrowUpRight, Info } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { platformIds, platforms, spotApp, type PlatformId } from "@/config/spot";
import { browserAdvice, detect, type Detection } from "@/lib/platform";
import { PlatformLogo } from "./platform-logo";

interface Props {
  /** Platform from ?platform=, takes precedence over detection. */
  requested: PlatformId | null;
  /** Server-side detection from the user agent. */
  detected: Detection;
}

export function InstallGuide({ requested, detected: serverDetected }: Props) {
  const [detected, setDetected] = useState<Detection>(serverDetected);
  const [selected, setSelected] = useState<PlatformId | null>(requested ?? serverDetected.platform);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // iPadOS Safari identifies as a Mac; only the browser knows about the touch screen.
  useEffect(() => {
    const client = detect(navigator.userAgent, navigator.maxTouchPoints);
    if (client.platform === serverDetected.platform && client.browser === serverDetected.browser) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time correction after hydration
    setDetected(client);
    if (!requested) setSelected(client.platform);
  }, [requested, serverDetected.platform, serverDetected.browser]);

  const choose = (id: PlatformId) => {
    setSelected(id);
    const url = new URL(window.location.href);
    url.searchParams.set("platform", id);
    window.history.replaceState(null, "", url);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: platformIds.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = platformIds[(keys[event.key] + platformIds.length) % platformIds.length];
    choose(next);
    tabRefs.current[next]?.focus();
  };

  const platform = selected ? platforms[selected] : null;
  const onThisDevice = selected !== null && selected === detected.platform;
  const advice = platform && onThisDevice ? browserAdvice(platform.id, detected.browser) : null;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Kies je apparaat"
        className="flex flex-wrap gap-2"
      >
        {platformIds.map((id, index) => {
          const item = platforms[id];
          const active = id === selected;
          return (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[id] = node;
              }}
              id={`tab-${id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="installatie-stappen"
              tabIndex={active || (!selected && index === 0) ? 0 : -1}
              onClick={() => choose(id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              data-testid={`platform-tab-${id}`}
              className={`relative flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[15px] transition-colors ${
                active
                  ? "border-navy bg-navy text-white"
                  : "border-line bg-surface text-ink hover:border-line-strong"
              }`}
            >
              <PlatformLogo logo={item.logo} className="size-4" />
              {item.name}
              {id === detected.platform ? <span className="sr-only"> (dit apparaat)</span> : null}
            </button>
          );
        })}
      </div>

      <div
        id="installatie-stappen"
        role="tabpanel"
        aria-labelledby={platform ? `tab-${platform.id}` : undefined}
        className="mt-6 rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:p-8"
        data-testid="install-panel"
        data-platform={platform?.id ?? ""}
      >
        {platform ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div className="flex items-center gap-3">
                <PlatformLogo logo={platform.logo} className="size-6 text-ink" />
                <h2 className="font-display text-[24px] leading-tight font-semibold tracking-[-0.02em]">
                  SPOT voor {platform.name}
                </h2>
              </div>
              {onThisDevice ? (
                <span className="rounded-full bg-page px-3 py-1 text-sm text-muted" data-testid="this-device">
                  Dit apparaat
                </span>
              ) : null}
            </div>

            <dl className="mt-4 grid gap-x-8 gap-y-1 text-[15px] sm:grid-cols-[auto_1fr]">
              <dt className="text-muted">Aanbevolen browser</dt>
              <dd className="text-ink" data-testid="recommended-browser">{platform.recommendedBrowser}</dd>
              <dt className="text-muted">Vereisten</dt>
              <dd className="text-ink">{platform.requirements}</dd>
            </dl>

            {advice ? (
              <p className="mt-4 flex gap-2 rounded-xl bg-page px-4 py-3 text-[15px] text-ink" data-testid="browser-advice">
                <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                {advice}
              </p>
            ) : null}
            {!onThisDevice && detected.platform ? (
              <p className="mt-4 flex gap-2 rounded-xl bg-page px-4 py-3 text-[15px] text-ink" data-testid="other-device">
                <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                Volg deze stappen op je {platform.name} zelf. Open daar {spotApp.displayHost}.
              </p>
            ) : null}

            <h3 className="mt-7 text-[17px] font-medium">Installeren met {platform.primary.browser}</h3>
            <ol className="mt-3 space-y-3" data-testid="install-steps">
              {platform.primary.steps.map((step, index) => (
                <li key={step} className="flex gap-4 text-[16px] leading-relaxed text-ink">
                  <span className="mt-[1px] flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-[13px] tabular-nums text-muted">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[15px] leading-relaxed">{platform.result}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-muted">{platform.shortcutNote}</p>

            {platform.alternative ? (
              <p className="mt-5 border-t border-line pt-5 text-[15px] leading-relaxed">
                <span className="text-ink">Met {platform.alternative.browser}: </span>
                {platform.alternative.steps.join(" ")}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap gap-3">
              <a href={spotApp.installUrl} className="button button-primary" data-testid="open-install">
                Open SPOT om te installeren
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <a href={spotApp.url} className="button button-secondary" data-testid="browser-fallback">
                Gebruik SPOT zonder installatie
              </a>
            </div>
          </>
        ) : (
          <div data-testid="no-platform">
            <h2 className="font-display text-[24px] leading-tight font-semibold tracking-[-0.02em]">Kies je apparaat.</h2>
            <p className="mt-2 text-[16px] leading-relaxed">
              We konden je apparaat niet herkennen. Kies hierboven je apparaat voor de juiste stappen, of gebruik SPOT
              direct in je browser.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={spotApp.url} className="button button-secondary" data-testid="browser-fallback">
                Gebruik SPOT zonder installatie
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
