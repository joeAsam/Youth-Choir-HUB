"use client";

import { useEffect, useRef, useState } from "react";
import { Poster } from "./Poster";

/*
 * The landing page intro. Four strands of song posters, one per voice part, spin in a
 * helix around a progress ring; at 100 the ring opens and the camera flies through it
 * onto the hero wall.
 *
 * html[data-loader] drives it (styles in globals.css, "Loader"):
 *   on    set before first paint by the inline script in layout.tsx, once per session
 *   play  this component has taken over
 *   open  the ring is opening onto the page
 *   (none) finished, skipped, already seen, or reduced motion
 */

/** Milliseconds. Tune the intro's length here. */
const TIMING = { count: 4600, hold: 900, dive: 1800 };
const VOICES = ["Sopranos in", "Altos in", "Tenors in", "Basses in"];
const PER_VOICE = 10;
const RING = 100;
/** Longest the intro may run before it is ended, e.g. in a throttled tab. */
const LIMIT = 14000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CARDS = Array.from({ length: PER_VOICE * VOICES.length }, (_, n) => {
  const voice = n % VOICES.length;
  const step = Math.floor(n / VOICES.length);
  return {
    // 7 shares no factor with the 18 posters, so every song appears before any repeats.
    poster: n * 7,
    angle: voice * 90 + step * 31,
    level: step - (PER_VOICE - 1) / 2 + voice * 0.25,
    joinsAt: (voice + step / PER_VOICE) / VOICES.length,
  };
});

const point = (deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(104 + RING * Math.cos(a)).toFixed(3)} ${(104 + RING * Math.sin(a)).toFixed(3)}`;
};
const ARCS = VOICES.map((_, i) => `M${point(i * 90 + 4)}A${RING} ${RING} 0 0 1 ${point(i * 90 + 86)}`);

export function Loader() {
  const loader = useRef<HTMLDivElement>(null);
  // Posters are only rendered when the intro is going to play.
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.loader) setActive(true);
  }, []);

  useEffect(() => {
    const el = loader.current;
    if (!active || !el) return;
    const root = document.documentElement;
    const q = <T extends Element>(sel: string) => el.querySelector<T>(sel)!;
    const bg = q<HTMLElement>(".loader__bg");
    const world = q<HTMLElement>(".loader__world");
    const ring = q<SVGElement>(".loader__ring");
    const read = q<HTMLElement>(".loader__read");
    const num = q<HTMLElement>(".loader__num");
    const label = q<HTMLElement>(".loader__label");
    const arcs = Array.from(el.querySelectorAll<SVGPathElement>(".loader__arc"));
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".loader__card"));
    const joined = CARDS.map(() => 0);
    const rest = Array.from(el.parentElement?.children ?? []).filter((n) => n !== el);

    let frame = 0;
    let limit = 0;
    const stop = new AbortController();
    const release = () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(limit);
      stop.abort();
      rest.forEach((n) => n.removeAttribute("inert"));
    };
    const finish = () => {
      release();
      delete root.dataset.loader;
      setActive(false);
    };

    // A slow connection may already have hit the CSS failsafe: don't bring the intro back.
    if (getComputedStyle(el).opacity !== "1") {
      finish();
      return release;
    }

    root.dataset.loader = "play";
    rest.forEach((n) => n.setAttribute("inert", ""));
    limit = window.setTimeout(finish, LIMIT);

    let fontsReady = false;
    Promise.race([document.fonts?.ready, new Promise((r) => window.setTimeout(r, 4000))]).then(() => (fontsReady = true));

    // Hold the page still without hiding the scrollbar, so nothing shifts at the end.
    const { signal } = stop;
    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("wheel", block, { passive: false, signal });
    el.addEventListener("touchmove", block, { passive: false, signal });
    q(".loader__skip").addEventListener("click", finish, { signal });
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") finish();
        else if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key)) e.preventDefault();
        else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
      },
      { signal },
    );
    let px = 0;
    let py = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        px = (e.clientX / window.innerWidth) * 2 - 1;
        py = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true, signal },
    );

    let phase: "count" | "hold" | "dive" = "count";
    let progress = 0;
    let rotation = 0;
    let leanX = 0;
    let leanY = 0;
    let started = 0;
    let last = 0;

    const draw = (now: number) => {
      if (!last) last = started = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      const t = now - started;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      last = now;
      let dive = 0;
      let spin = 34 + progress * 56; // degrees per second

      if (phase === "count") {
        const x = clamp01(t / TIMING.count);
        let target = x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2;
        if (!fontsReady) target = Math.min(target, 0.9);
        progress = lerp(progress, target, 1 - Math.exp(-dt * 9));
        if (target === 1 && progress > 0.995) {
          progress = 1;
          phase = "hold";
          started = now;
        }
        const percent = String(Math.round(progress * 100));
        if (num.textContent !== percent) {
          num.textContent = percent;
          el.setAttribute("aria-valuenow", percent);
        }
        label.textContent = progress === 1 ? "All together" : VOICES[Math.min(VOICES.length - 1, Math.floor(progress * VOICES.length))];
        arcs.forEach((arc, i) => {
          const fill = clamp01(progress * arcs.length - i);
          arc.style.strokeDashoffset = String(100 - fill * 100);
          arc.style.opacity = fill > 0 ? "1" : "0";
        });
      } else if (phase === "hold") {
        const x = clamp01(t / TIMING.hold);
        spin = 90 + x * x * 130;
        ring.style.transform = `scale(${1 + Math.sin(x * Math.PI) * 0.08 - x * x * 0.06})`;
        if (x === 1) {
          phase = "dive";
          started = now;
          bg.style.setProperty("--hole", `${RING * 0.94}px`);
          root.dataset.loader = "open";
        }
      } else {
        dive = clamp01(t / TIMING.dive);
        spin = 220 + dive * 400;
        const scale = 0.94 + Math.pow(dive, 3) * (Math.hypot(vw, vh) / 2 / RING) * 1.25;
        ring.style.transform = `scale(${scale})`;
        ring.style.opacity = String(1 - clamp01((dive - 0.75) / 0.25));
        bg.style.setProperty("--hole", `${RING * scale}px`);
        read.style.opacity = String(1 - clamp01(dive / 0.22));
        read.style.transform = `scale(${1 + dive * 1.5})`;
        if (dive === 1) return finish();
      }

      rotation += spin * dt;
      leanX = lerp(leanX, px, 0.06);
      leanY = lerp(leanY, py, 0.06);
      const rush = dive * dive * dive;
      const gap = vh * 0.135 * (1 + rush);
      const radius = Math.min(vw * 0.46, vh * 0.56, 520) * (0.74 + 0.26 * (1 - Math.pow(1 - progress, 3))) * (1 + rush * 1.6);
      world.style.transform = `translateZ(${-260 + dive * dive * 1150}px) rotateX(${-9 - leanY * 7 + dive * 9}deg) rotateZ(${leanX * 4}deg) rotateY(${rotation}deg)`;
      cards.forEach((card, i) => {
        const { angle, level, joinsAt } = CARDS[i];
        if (progress >= joinsAt * 0.92) joined[i] = lerp(joined[i], 1, 1 - Math.exp(-dt * 6));
        const k = joined[i];
        const front = (Math.cos(((angle + rotation) * Math.PI) / 180) + 1) / 2;
        card.style.opacity = String(k * (0.25 + 0.75 * front) * (1 - clamp01((dive - 0.6) / 0.4)));
        card.style.transform = `rotateY(${angle}deg) translate3d(0, ${level * gap + (1 - k) * 120}px, ${radius}px) scale(${0.3 + 0.7 * k})`;
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return release;
  }, [active]);

  return (
    <div ref={loader} className="loader" role="progressbar" aria-label="Loading ChoirHub" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <div className="loader__bg" />
      <div className="loader__stage" aria-hidden="true">
        <div className="loader__world">
          {active &&
            CARDS.map((card, i) => (
              <div key={i} className="loader__card">
                <Poster n={card.poster} />
              </div>
            ))}
        </div>
      </div>
      <div className="loader__core">
        <svg className="loader__ring" viewBox="0 0 208 208" aria-hidden="true">
          <circle cx="104" cy="104" r={RING} />
          {ARCS.map((d) => (
            <g key={d}>
              <path className="loader__track" d={d} />
              <path className="loader__arc" d={d} pathLength={100} />
            </g>
          ))}
        </svg>
        <div className="loader__read">
          <span className="loader__num">0</span>
          <span className="loader__label">{VOICES[0]}</span>
        </div>
      </div>
      <button className="loader__skip" type="button">
        Skip intro
      </button>
    </div>
  );
}
