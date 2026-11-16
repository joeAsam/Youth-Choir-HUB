import type { ReactNode } from "react";

/** The brand mark, in a 12×12 box. */
export const MARK_PATH = "M1 5h2v6H1zM5 1h2v10H5zM9 3.5h2V11H9z";

/** Wordmark: tracked caps followed by a small accent mark. */
export function Brand({ className = "" }: { className?: string }) {
  return (
    <a href="#top" className={`brand ${className}`} aria-label="ChoirHub home">
      <span>CHOIRHUB</span>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path d="M1 5h2v6H1zM5 1h2v10H5zM9 3.5h2V11H9z" />
      </svg>
    </a>
  );
}

export function Arrow() {
  return (
    <svg
      className="btn__arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.75 8h10.5M9 3.75 13.25 8 9 12.25" />
    </svg>
  );
}

/** Primary pill button with the light sweep on hover. */
export function Button({
  href,
  children,
  size = "md",
  arrow = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  size?: "sm" | "md";
  arrow?: boolean;
  className?: string;
}) {
  return (
    <a href={href} className={`btn btn--${size} ${className}`}>
      <span className="btn__label">
        {children}
        {arrow && (
          <span className="btn__tail">
            <Arrow />
          </span>
        )}
      </span>
      <span className="btn__sweep" aria-hidden="true" />
    </a>
  );
}

export function Globe() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.2" />
      <path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" />
    </svg>
  );
}

export function LocalePill() {
  return (
    <button type="button" className="locale" aria-label="Language: English">
      <Globe />
      en
    </button>
  );
}

export function Check() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 8.5 3.2 3.2L13 4.8" />
    </svg>
  );
}
