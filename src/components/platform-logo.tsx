import type { LogoId } from "@/config/spot";
import { logoPaths } from "./platform-logo-paths";

export function PlatformLogo({ logo, className = "size-4" }: { logo: LogoId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={logoPaths[logo]} />
    </svg>
  );
}
