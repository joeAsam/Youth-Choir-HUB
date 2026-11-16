import Link from "next/link";

/** ChoirHub wordmark: tracked caps followed by a small three-bar "sound" mark. */
export function HubBrand({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`brand ${className}`} aria-label="ChoirHub home">
      <span>CHOIRHUB</span>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <rect x="1" y="5" width="2" height="6" rx="1" />
        <rect x="5" y="1" width="2" height="10" rx="1" />
        <rect x="9" y="3.5" width="2" height="7.5" rx="1" />
      </svg>
    </Link>
  );
}
