"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/session";
import { Brand } from "./ui";

const LINKS = [
  { href: "#top", label: "Home", current: true },
  { href: "#how", label: "How it works" },
  { href: "#categories", label: "Songs" },
  { href: "#roles", label: "For leaders" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const { member } = useSession();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const cta = member ? { href: "/home", label: "Open the hub" } : { href: "/signup", label: "Join the choir" };

  return (
    <div className="nav-shell">
      <nav className="nav" aria-label="Primary" data-nav data-menu-open={open}>
        <Brand className="nav__brand" />
        <div className="nav__links">
          {LINKS.map((link) => (
            <a key={link.label} href={link.href} aria-current={link.current ? "page" : undefined}>
              {link.label}
            </a>
          ))}
        </div>
        <div className="nav__actions">
          {!member && (
            <Link className="nav__signin" href="/login">
              Sign in
            </Link>
          )}
          <Link href={cta.href} className="btn btn--sm">
            <span className="btn__label">{cta.label}</span>
            <span className="btn__sweep" aria-hidden="true" />
          </Link>
        </div>
        <Link href={cta.href} className="btn btn--sm nav__cta-mobile">
          <span className="btn__label">{cta.label}</span>
          <span className="btn__sweep" aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="nav__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
        <div className="nav__menu" id="mobile-menu" hidden={!open}>
          {LINKS.map((link) => (
            <a key={link.label} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          {!member && <Link href="/login">Sign in</Link>}
        </div>
      </nav>
    </div>
  );
}
