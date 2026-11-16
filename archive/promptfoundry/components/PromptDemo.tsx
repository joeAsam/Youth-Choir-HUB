"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { PIN_POSTER } from "./HowItWorks";
import { Poster } from "./Poster";

const TILES = [
  { glyph: "{ }", face: "#0d1117", edge: "#000000", ink: "#f4f4f0", rx: 14, ry: 22, rz: -6, dy: 0.34 },
  { glyph: "◎", face: "#ffffff", edge: "#c9c5d2", ink: "#16161d", rx: 10, ry: 12, rz: 4, dy: 0.16 },
  { glyph: "/>", face: "#d97757", edge: "#a9533a", ink: "#fff6f0", rx: 8, ry: 0, rz: -2, dy: 0 },
  { glyph: "◆", face: "#141414", edge: "#000000", ink: "#f4f4f0", rx: 10, ry: -14, rz: 5, dy: 0.2 },
  { glyph: "＋", face: "#ffffff", edge: "#c9c5d2", ink: "#6b4dff", rx: 14, ry: -24, rz: -4, dy: 0.4 },
];

function Terminal() {
  return (
    <div className="term" role="img" aria-label="Terminal preview: a coding agent waiting for a pasted prompt">
      <div className="term__bar">
        <div className="term__dots">
          <i />
          <i />
          <i />
        </div>
        <p>promptfoundry — agent</p>
        <span>+</span>
      </div>
      <div className="term__body">
        <p>
          <span className="term__user">user</span>
          <span className="term__path"> ~/promptfoundry</span> $ agent
        </p>
        <div className="term__welcome">
          <span className="term__label">Coding agent</span>
          <pre className="term__mascot">{"▛▀▀▜\n▌▪▪▐\n▙▄▄▟"}</pre>
          <div>
            <p className="term__strong">Good to see you.</p>
            <p>What are we building today?</p>
            <p className="term__path">~/promptfoundry</p>
          </div>
        </div>
        <p className="term__dim">Paste a PromptFoundry prompt to begin.</p>
        <div className="term__input">
          <span>❯</span>
          <p className="term__prompt">
            Build a landing page with a scroll-driven hero wall, a pinned
            three-step story, a pricing table and live 3D scenes. Keep the
            palette near-black with one violet accent.
            <i className="term__cursor" />
          </p>
        </div>
        <div className="term__status">
          <span>Prompt preview · demo</span>
          <span>~/promptfoundry</span>
        </div>
        <div className="term__unlock">
          <p>The full prompt and source come with any plan.</p>
          <a href="#pricing">[ See plans ↗ ]</a>
        </div>
      </div>
    </div>
  );
}

/** The site the prompt is applied to. `applied` swaps plain for finished. */
export function SitePreview({ applied, id }: { applied: boolean; id?: string }) {
  return (
    <div className="site" id={id} data-applied={applied}>
      <div className="site__plain">
        <span className="site__badge">Coastal freight, door to door</span>
        <p className="site__h">
          Harbor &amp; Line.
          <em>Scheduled to the hour.</em>
        </p>
        <p className="site__lede">
          Air, sea and road freight on one booking, with tracking that updates
          as your cargo moves.
        </p>
      </div>
      <div className="site__rich" aria-hidden={!applied}>
        <Poster n={11} />
        <div className="site__rich-copy">
          <span>Harbor &amp; Line</span>
          <strong>Scheduled to the hour.</strong>
        </div>
      </div>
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
    // Same window Motion uses: starts when the rail top is half way up the screen and
    // lasts 5.5 viewports; 0.2–0.95 of it moves the track across.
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
      <section
        ref={rail}
        className="rail"
        data-live-zone
        aria-label="Step three: hand over the prompt"
        onFocus={revealFocused}
      >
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
                  <span className="label">03 — Hand over the prompt</span>
                  Drop it into the AI coding tool you already use.
                </h3>
                <div className="tools">
                  <p className="sr-only">Works in five popular AI coding tools.</p>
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
                  <Terminal />
                </div>
              </div>
            </div>

            <div className="rail__slide">
              <div className="rail__col rail__col--copy rail__col--split">
                <h3 className="rail__h">
                  <span className="label">Done</span>
                  That&rsquo;s the whole job. One prompt, about a minute, and
                  you keep the code.
                </h3>
                <div className="demo">
                  <p>You read the prompt. Watch what it does.</p>
                  <button
                    type="button"
                    aria-controls="demo-site"
                    aria-pressed={applied}
                    onClick={() => setApplied((value) => !value)}
                  >
                    {applied ? "Undo the prompt ↺" : "Run the prompt ↵"}
                  </button>
                  <span aria-live="polite">
                    {applied ? "After the prompt" : "Before the prompt"} ·
                    interactive example
                  </span>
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

      {/* A 220svh gap. The caption is fixed and the preview frame flies from the
          rail into the sphere; Motion drives both from one progress value. */}
      <section className="handoff" aria-labelledby="handoff-title">
        <div className="handoff__copy">
          <p className="kicker">Why PromptFoundry</p>
          <h2 id="handoff-title">
            Why this, and
            <br />
            not the rest?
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
