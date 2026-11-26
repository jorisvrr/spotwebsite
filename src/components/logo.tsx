import Image from "next/image";
import Link from "next/link";

/** Official SPOT wordmark (mark + name), unmodified apart from cropping. */
export function Logo({ height = 28, href = "/" }: { height?: number; href?: string }) {
  const width = Math.round((373 / 128) * height);
  return (
    <Link href={href} className="inline-flex shrink-0 items-center rounded-md" aria-label="SPOT, naar de startpagina">
      <Image src="/brand/spot-logo.png" alt="SPOT" width={width} height={height} priority unoptimized />
    </Link>
  );
}
