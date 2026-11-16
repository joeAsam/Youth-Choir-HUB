import type { CSSProperties } from "react";
import { Poster } from "./Poster";

const COLS = 9;
const ROWS = 9;

/**
 * Curved wall of live thumbnails. Motion (see Motion.tsx) scales the wall to 0.8,
 * fades in the veil and raises the headline as the section scrolls, and tilts the
 * wall toward the pointer.
 */
export function HeroWall() {
  const tiles = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      tiles.push(
        <div
          key={`${row}-${col}`}
          className="tile"
          data-c={col}
          style={
            {
              "--dc": col - (COLS - 1) / 2,
              "--dr": row - (ROWS - 1) / 2,
              "--delay": `${((row * 7 + col * 3) % 13) * -0.5}s`,
            } as CSSProperties
          }
        >
          <Poster n={row * 5 + col * 7} live />
          <i className="tile__sheen" />
        </div>,
      );
    }
  }

  return (
    <section className="wall" data-live-zone aria-labelledby="hero-title">
      <div className="wall__stage">
        <div className="wall__field" aria-hidden="true">
          <div className="wall__grid">{tiles}</div>
        </div>
        <div className="wall__vignette" aria-hidden="true" />
        <div className="wall__message">
          <h1 id="hero-title">
            Every voice,
            <br />
            every rehearsal,
            <br />
            one hub.
          </h1>
          <p className="wall__sub">Songs, schedules and the register for your whole choir.</p>
          <a className="cta" href="/signup">
            Join the choir <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
