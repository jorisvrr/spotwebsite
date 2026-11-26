"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { platforms, type PlatformId } from "@/config/spot";
import { detectPlatform } from "@/lib/platform";
import { PlatformLogo } from "./platform-logo";

function subscribe() {
  return () => {};
}

function clientPlatform(): PlatformId | null {
  return detectPlatform(navigator.userAgent, navigator.maxTouchPoints);
}

/**
 * Primary CTA. Server-rendered as "Installeer SPOT"; after hydration it names the visitor's
 * device and preselects it on /download. It never starts a download.
 */
export function InstallButton({ className = "" }: { className?: string }) {
  const platform = useSyncExternalStore(subscribe, clientPlatform, () => null);
  const info = platform ? platforms[platform] : null;
  const href = info ? `/download?platform=${info.id}` : "/download";

  return (
    <Link href={href} className={`button button-primary ${className}`} data-testid="install-cta" data-platform={platform ?? ""}>
      {info ? <PlatformLogo logo={info.logo} className="size-[18px] -ml-0.5" /> : null}
      {info ? `Installeer op ${info.device}` : "Installeer SPOT"}
    </Link>
  );
}
