"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { PIN_POSTER } from "./HowItWorks";
import { Poster } from "./Poster";

const TILES = [
  { glyph: "S", face: "#d09df2", edge: "#9a6cc0", ink: "#2a1340", rx: 14, ry: 22, rz: -6, dy: 0.34 },
  { glyph: "A", face: "#9df2eb", edge: "#5fbab3", ink: "#0f3533", rx: 10, ry: 12, rz: 4, dy: 0.16 },
  { glyph: "♪", face: "#7c5cff", edge: "#4b31b8", ink: "#f4f4f0", rx: 8, ry: 0, rz: -2, dy: 0 },
  { glyph: "T", face: "#f5e2a4", edge: "#c4ad66", ink: "#3a2e0b", rx: 10, ry: -14, rz: 5, dy: 0.2 },
  { glyph: "B", face: "#9dcaf2", edge: "#5f93c2", ink: "#0e2a44", rx: 14, ry: -24, rz: -4, dy: 0.4 },
];

/** A still of the hub's "next rehearsal" card, sized to its frame with container units. */
function RehearsalMock() {
  return (
    <div className="mock" role="img" aria-label="The ChoirHub home screen: next rehearsal on Tuesday at six, marked as coming, with three songs to prepare">
      <div className="mock__bar">
        <span className="mock__brand">CHOIRHUB</span>
        <span className="mock__me">AO</span>
      </div>
      <div className="mock__body">
        <p className="mock__label">Next rehearsal</p>
        <p className="mock__title">Weekly rehearsal</p>
        <p className="mock__when">Tuesday 17 November · 18:00–20:00</p>
        <p className="mock__venue">St. Luke&rsquo;s Hall, Room 2</p>
        <div className="mock__rsvp">
          <span data-on="true">Coming</span>
          <span>Maybe</span>
          <span>Can&rsquo;t come</span>
        </div>
        <p className="mock__label">Songs to prepare</p>
        <ul className="mock__songs">
          {[
            [12, "O Holy Night", "Adolphe Adam · SATB"],
            [14, "Down to the River", "Traditional · SATB"],
            [5, "Total Praise", "R. Smallwood · SATB"],
          ].map(([n, title, meta]) => (
            <li key={title as string}>
              <span className="mock__cover">
                <Poster n={n as number} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{meta}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const REGISTER: Array<[string, string, "soprano" | "alto" | "tenor" | "bass", "present" | "late" | "absent" | null]> = [
  ["Grace Mensah", "GM", "soprano", "present"],
  ["Ada Okafor", "AO", "soprano", null],
  ["Marta Ruiz", "MR", "alto", "present"],
  ["Joy Adeyemi", "JA", "alto", "late"],
  ["Daniel Owusu", "DO", "tenor", "present"],
  ["Samuel Eze", "SE", "bass", "present"],
];

/**
 * The register for tonight. `applied` checks Ada in. Also shown in the sphere's
 * reserved tile (with html[data-demo-applied] deciding the state there).
 */
export function SitePreview({ applied, id }: { applied: boolean; id?: string }) {
  const here = REGISTER.filter(([, , , s]) => s === "present" || s === "late").length + (applied ? 1 : 0);
  return (
    <div className="regp" id={id} data-applied={applied}>
      <div className="regp__head">
        <span className="regp__label">Tonight&rsquo;s register</span>
        <span className="regp__count">
          <strong>{here}</strong> of {REGISTER.length} here
        </span>
      </div>
      <ul className="regp__list">
        {REGISTER.map(([name, ini, part, status]) => {
          const mine = status === null;
          const shown = mine ? (applied ? "present" : null) : status;
          return (
            <li key={name} className="regp__row" data-mine={mine || undefined}>
              <span className="regp__who">
                <i data-part={part}>{ini}</i>
                {name}
                {mine && <em>you</em>}
              </span>
              <span className="regp__status" data-status={shown ?? "none"}>
                {shown === "present" ? "Present" : shown === "late" ? "Late" : "Not in yet"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PromptDemo() {
  const [applied, setApplied] = useState(false);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.demoApplied = String(applied);
  }, [applied]);

  /* The slides move sideways as the page scrolls, so the browser cannot bring a
     focused control into view by itself. Scroll to the point where its slide is centred. */
  const revealFocused = (event: FocusEvent<HTMLElement>) => {
    const section = rail.current;
    const target = event.target as HTMLElement;
    if (!section || !target.matches(":focus-visible")) return;
    const slide = target.closest<HTMLElement>(".rail__slide");
    const track = section.querySelector<HTMLElement>(".rail__track");
    if (!slide || !track || window.matchMedia("(max-width: 767px)").matches) return;
    const index = Array.from(track.children).indexOf(slide);
    if (index < 1) return;
    const vh = window.innerHeight;
    const start = section.getBoundingClientRect().top + window.scrollY - vh * 0.5;
    const t = 0.2 + 0.75 * (index / 2);
    const top = start + t * 5.5 * vh;
    const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o: object) => void } }).lenis;
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top });
  };

  return (
    <>
      <div className="pinclone" aria-hidden="true">
        <div className="chip chip--c3">
          <Poster n={PIN_POSTER} live />
        </div>
      </div>
      <section ref={rail} className="rail" data-live-zone aria-label="Step three: show up ready" onFocus={revealFocused}>
        <div className="rail__drop" aria-hidden="true">
          <div className="chip chip--c3">
            <Poster n={PIN_POSTER} live />
          </div>
        </div>
        <div className="rail__stage">
          <div className="rail__track">
            <div className="rail__slide rail__slide--lead" aria-hidden="true" />

            <div className="rail__slide">
              <div className="rail__col rail__col--copy">
                <h3 className="rail__h">
                  <span className="label">03 — Show up ready</span>
                  Say you&rsquo;re coming in one tap, and see the set list before you leave home.
                </h3>
                <div className="tools">
                  <p className="sr-only">For sopranos, altos, tenors and basses.</p>
                  <ul className="tools__list" aria-hidden="true">
                    {TILES.map((tile, index) => (
                      <li
                        key={index}
                        className="tools__slot"
                        style={
                          {
                            "--face": tile.face,
                            "--edge": tile.edge,
                            "--ink": tile.ink,
                            "--rx": `${tile.rx}deg`,
                            "--ry": `${tile.ry}deg`,
                            "--rz": `${tile.rz}deg`,
                            "--dy": tile.dy,
                            "--float-delay": `${index * -0.9}s`,
                          } as CSSProperties
                        }
                      >
                        <span className="tools__float">
                          <span className="tools__tile">
                            <i />
                            <i />
                            <i />
                            <span className="tools__face">{tile.glyph}</span>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="rail__col rail__col--media">
                <div className="chip chip--frame">
                  <RehearsalMock />
                </div>
              </div>
            </div>

            <div className="rail__slide">
              <div className="rail__col rail__col--copy rail__col--split">
                <h3 className="rail__h">
                  <span className="label">Done</span>
                  Check in at the door. The register fills itself.
                </h3>
                <div className="demo">
                  <p>You&rsquo;ve seen the schedule. Now check in.</p>
                  <button type="button" aria-controls="demo-site" aria-pressed={applied} onClick={() => setApplied((value) => !value)}>
                    {applied ? "Undo check-in ↺" : "Check in ↵"}
                  </button>
                  <span aria-live="polite">{applied ? "You're marked present" : "Not checked in yet"} · interactive example</span>
                </div>
              </div>
              <div className="rail__col rail__col--media">
                <div className="chip chip--frame">
                  <SitePreview applied={applied} id="demo-site" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* A 220svh gap. The caption is fixed and the register flies from the rail
          into the sphere; Motion drives both from one progress value. */}
      <section className="handoff" aria-labelledby="handoff-title">
        <div className="handoff__copy">
          <p className="kicker">Why ChoirHub</p>
          <h2 id="handoff-title">
            Less admin,
            <br />
            more singing.
          </h2>
        </div>
      </section>
      <div className="handoff__frame" aria-hidden="true">
        <div className="chip chip--frame">
          <SitePreview applied={applied} />
        </div>
      </div>
    </>
  );
}
