"use client";

import { useEffect, useState } from "react";
import { Brand, Button, LocalePill } from "./ui";

const LINKS = [
  { href: "#top", label: "Home", current: true },
  { href: "#categories", label: "Gallery" },
  { href: "#pricing", label: "Pricing" },
  { href: "#custom", label: "Work With Us" },
];

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="nav-shell">
      <nav className="nav" aria-label="Primary" data-nav data-menu-open={open}>
        <Brand className="nav__brand" />
        <div className="nav__links">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              aria-current={link.current ? "page" : undefined}
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="nav__actions">
          <a className="nav__signin" href="#pricing">
            Sign in
          </a>
          <LocalePill />
          <Button href="#pricing" size="sm">
            Get full access
          </Button>
        </div>
        <Button href="#pricing" size="sm" className="nav__cta-mobile">
          Get full access
        </Button>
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
          <a href="#pricing" onClick={() => setOpen(false)}>
            Sign in
          </a>
        </div>
      </nav>
    </div>
  );
}
