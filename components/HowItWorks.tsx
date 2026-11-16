import { FEATURES, PlanCard } from "./PlanCards";
import { Poster } from "./Poster";

const JOURNEY = [3, 10, 12, 8];
const MARQUEE = [0, 1, 3, 2, 4, 6, 5, 7, 8, 9, 11, 13, 14];
const PIN_CHIP = 6;

/**
 * Pinned for six viewports. Motion drives one value h from 0 to 6: the deck
 * spreads (0–1), straightens (1–2.5), leaves (3–3.8), then the three feature
 * cards rise (3.2–3.95) and deal out from the middle (3.7–4.7).
 */
export function HowItWorks() {
  return (
    <section className="how" id="how" data-live-zone aria-labelledby="how-title">
      <div className="how__stage">
        <div className="how__head how__head--intro">
          <p className="kicker">How it works</p>
          <h2 id="how-title">
            From sign-up
            <br />
            to the front row.
          </h2>
          <p className="note">No group-chat archaeology. No paper register.</p>
        </div>

        <div className="how__head how__head--step">
          <h3 className="step-title">01 — Join and pick your part</h3>
          <p className="note">
            Create an account, choose soprano, alto, tenor or bass, and the hub
            puts your part first.
          </p>
        </div>

        <div className="how__plans" inert aria-hidden="true">
          <div className="plan-grid plan-grid--deal">
            {FEATURES.map((card) => (
              <PlanCard key={card.id} plan={card} headingLevel="h4" live />
            ))}
          </div>
        </div>

        {JOURNEY.map((n, index) => (
          <div key={n} className={`journey journey--${index + 1}`} aria-hidden="true">
            <div className="journey__front">
              <Poster n={n} live />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Step two: a caption over a tilted strip of songs that slides into place. */
export function PickTemplate() {
  return (
    <section className="strip" data-live-zone aria-labelledby="strip-title">
      <div className="strip__cap">
        <h3 className="step-title" id="strip-title">
          02 — Learn your part
        </h3>
        <p className="note">
          Lyrics, scores and practice tracks for every song, with your part
          ready to play.
        </p>
      </div>
      <div className="strip__wrap" aria-hidden="true">
        <div className="strip__track">
          {MARQUEE.map((n, index) => (
            <div key={index} className={`chip chip--c${(index % 4) + 1}${index === PIN_CHIP ? " chip--pin" : ""}`}>
              <Poster n={n} live />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const PIN_POSTER = MARQUEE[PIN_CHIP];
