import { PLANS, PlanCard } from "./PlanCards";
import { Poster } from "./Poster";

const JOURNEY = [
  { n: 3, name: "Halcyon Studio Hero" },
  { n: 10, name: "Gridline Product Launch" },
  { n: 12, name: "Larder Restaurant Site" },
  { n: 8, name: "Signal Ops Dashboard" },
];

const MARQUEE = [0, 1, 3, 2, 4, 6, 5, 7, 8, 9, 11, 13, 14];
const PIN_CHIP = 6;

/**
 * Pinned for six viewports. Motion drives one progress value h from 0 to 6:
 * cards spread (0–1), straighten (1–2.5), leave (3–3.8), plans rise (3.2–3.95)
 * and deal out from the middle card (3.7–4.7).
 */
export function HowItWorks() {
  return (
    <section className="how" data-live-zone aria-labelledby="how-title">
      <div className="how__stage">
        <div className="how__head how__head--intro">
          <p className="kicker">How it works</p>
          <h2 id="how-title">
            From plan to live site
            <br />
            in three moves.
          </h2>
          <p className="note">Skip the brief. Skip the agency queue.</p>
        </div>

        <div className="how__head how__head--step">
          <h3 className="step-title">01 — Pick your access</h3>
          <p className="note">
            Go month to month, take a year, or buy it once. Each one opens the
            whole catalog and its source.
          </p>
        </div>

        <div className="how__plans" inert aria-hidden="true">
          <div className="plan-grid plan-grid--deal">
            {PLANS.map((plan, index) => (
              <PlanCard key={plan.id} plan={plan} index={index} headingLevel="h4" live />
            ))}
          </div>
        </div>

        {JOURNEY.map((card, index) => (
          <div key={card.name} className={`journey journey--${index + 1}`} aria-hidden="true">
            <div className="journey__front">
              <Poster n={card.n} live />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Step two: a caption over a tilted strip that slides as it scrolls into place. */
export function PickTemplate() {
  return (
    <section className="strip" data-live-zone aria-labelledby="strip-title">
      <div className="strip__cap">
        <h3 className="step-title" id="strip-title">
          02 — Find your build
        </h3>
        <p className="note">
          More than 300 finished builds in nine categories. Play the preview
          and keep the one you like.
        </p>
      </div>
      <div className="strip__wrap" aria-hidden="true">
        <div className="strip__track">
          {MARQUEE.map((n, index) => (
            <div
              key={index}
              className={`chip chip--c${(index % 4) + 1}${index === PIN_CHIP ? " chip--pin" : ""}`}
            >
              <Poster n={n} live />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const PIN_POSTER = MARQUEE[PIN_CHIP];
