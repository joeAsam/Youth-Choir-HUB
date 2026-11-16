import type { ReactNode } from "react";
import { Poster } from "@/components/Poster";
import { HubBrand } from "./Brand";

/** Split screen for sign in / sign up: a tilted wall of live song covers, then the form. */
export function AuthFrame({ title, lede, children, footer }: { title: string; lede: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="auth" data-live-zone data-inview="true">
      <div className="auth__wall" aria-hidden="true">
        <div className="auth__grid">
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} className="auth__tile">
              <Poster n={i * 5 + 1} live />
            </div>
          ))}
        </div>
        <div className="auth__veil" />
      </div>
      <section className="auth__panel">
        <HubBrand className="auth__brand" />
        <div className="auth__card">
          <h1>{title}</h1>
          <p className="auth__lede">{lede}</p>
          {children}
        </div>
        <p className="auth__foot">{footer}</p>
      </section>
    </main>
  );
}
