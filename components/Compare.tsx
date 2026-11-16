"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutQuad = (c: number) => (c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2);

type Mode = "scrub" | "sweep" | "drag";

/**
 * Before/after slider inside a monitor frame. Like the original it follows the
 * scroll (95% → 20% across the section), plays one sweep when the screen is half in
 * view, and once dragged or moved with the keyboard it stays where it was put.
 */
export function Compare() {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const mode = useRef<Mode>("scrub");
  const pos = useRef(95);

  const set = (value: number) => {
    pos.current = value;
    panel.current?.style.setProperty("--pos", `${value.toFixed(2)}%`);
    const h = handle.current;
    if (h) {
      const v = Math.round(value);
      h.setAttribute("aria-valuenow", String(v));
      h.setAttribute("aria-valuetext", `${v}% paper register shown`);
    }
  };

  useEffect(() => {
    const el = section.current;
    const p = panel.current;
    if (!el || !p) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const scrub = () => {
      raf = 0;
      if (mode.current !== "scrub") return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const u = clamp((vh - rect.top) / (rect.height + vh), 0, 1);
      set(lerp(95, 20, u));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(scrub);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    scrub();

    const sweep = () => {
      if (mode.current === "drag" || reduced) return;
      mode.current = "sweep";
      const legs = [
        { from: 50, to: 64, dur: 500 },
        { from: 64, to: 36, dur: 800 },
        { from: 36, to: 50, dur: 600 },
      ];
      let leg = 0;
      let start: number | null = null;
      const step = (now: number) => {
        if (mode.current !== "sweep") return;
        if (start === null) start = now;
        const { from, to, dur } = legs[leg];
        const c = Math.min(1, (now - start) / dur);
        set(lerp(from, to, easeInOutQuad(c)));
        if (c >= 1) {
          leg += 1;
          start = null;
          if (leg >= legs.length) {
            mode.current = "scrub";
            return;
          }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (mode.current === "drag") return io.disconnect();
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          sweep();
        }
      },
      { threshold: 0.55 },
    );
    io.observe(p);

    let dragging = false;
    const at = (clientX: number) => {
      const r = p.getBoundingClientRect();
      return r.width ? clamp(((clientX - r.left) / r.width) * 100, 2, 98) : 50;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      mode.current = "drag";
      dragging = true;
      p.setPointerCapture?.(e.pointerId);
      set(at(e.clientX));
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      if (e.buttons === 0) {
        dragging = false;
        return;
      }
      set(at(e.clientX));
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      try {
        p.releasePointerCapture?.(e.pointerId);
      } catch {
        /* already released */
      }
    };
    p.addEventListener("pointerdown", down);
    p.addEventListener("pointermove", move);
    p.addEventListener("pointerup", up);
    p.addEventListener("pointercancel", up);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      p.removeEventListener("pointerdown", down);
      p.removeEventListener("pointermove", move);
      p.removeEventListener("pointerup", up);
      p.removeEventListener("pointercancel", up);
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, (v: number) => number> = {
      ArrowLeft: (v) => v - 5,
      ArrowRight: (v) => v + 5,
      Home: () => 2,
      End: () => 98,
    };
    const fn = keys[event.key];
    if (!fn) return;
    event.preventDefault();
    mode.current = "drag";
    set(clamp(fn(pos.current), 2, 98));
  };

  return (
    <section ref={section} className="save" id="savings" aria-labelledby="save-title">
      <header className="save__head" data-reveal>
        <h2 id="save-title">
          Ditch the <span className="accent">clipboard</span>,{" "}
          <span className="nowrap">keep the music.</span>
        </h2>
        <p>A paper register takes ten minutes and gets lost in a folder. The hub takes one tap and remembers every rehearsal.</p>
      </header>

      <div className="monitor" data-reveal>
        <div className="monitor__body" />
        <div className="monitor__neck" />
        <div className="monitor__foot" />
        <div ref={panel} className="monitor__screen" style={{ ["--pos" as string]: "95%" }}>
          <div className="after" aria-hidden="true">
            <div className="appreg">
              <div className="appreg__top">
                <b>CHOIRHUB</b>
                <span>Weekly rehearsal · Tue 18:00</span>
                <em>18 of 20 here</em>
              </div>
              <div className="appreg__grid">
                {(
                  [
                    ["soprano", "Sopranos", ["Grace M.", "Ada O.", "Lena F.", "Priya N."], [1, 1, 1, 2]],
                    ["alto", "Altos", ["Marta R.", "Joy A.", "Claire D.", "Noor H."], [1, 2, 1, 1]],
                    ["tenor", "Tenors", ["Daniel O.", "Tomás R.", "Kofi M.", "Elias B."], [1, 1, 3, 1]],
                    ["bass", "Basses", ["Samuel E.", "Jonah P.", "Idris C.", "Felix W."], [1, 1, 1, 0]],
                  ] as const
                ).map(([part, label, names, marks]) => (
                  <div key={part} className="appreg__col" data-part={part}>
                    <p>{label}</p>
                    {names.map((name, i) => (
                      <span key={name} className="appreg__row">
                        {name}
                        <i data-s={marks[i]}>{["Absent", "Present", "Late", "Excused"][marks[i]]}</i>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <div className="appreg__foot">
                <span>Attendance this term</span>
                <strong>94%</strong>
                <i>
                  <b style={{ width: "94%" }} />
                </i>
              </div>
            </div>
          </div>
          <div className="before" aria-hidden="true">
            <div className="paper">
              <p className="paper__title">Register — Tues</p>
              <p className="paper__sub">pls sign in!! (pen on piano)</p>
              <ol className="paper__list">
                {["Grace ✓", "Ada ✓", "Lena — late?", "Priya ✓", "Marta ✓", "joy ✓", "Claire", "Noor ✓ (left early)", "Daniel ✓", "Tomas??", "Kofi", "Sam ✓"].map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
              <p className="paper__note">who has the tenor folder?</p>
            </div>
          </div>
          <div className="divider">
            <i className="divider__line" />
            <button
              ref={handle}
              type="button"
              className="divider__handle"
              role="slider"
              aria-label="Compare the paper register with the hub"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={95}
              aria-valuetext="95% paper register shown"
              onKeyDown={onKeyDown}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M6 4 2.5 8 6 12M10 4l3.5 4-3.5 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
