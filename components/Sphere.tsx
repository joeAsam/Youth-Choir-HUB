"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Poster } from "./Poster";
import { SitePreview } from "./PromptDemo";

/* Latitude bands: [phi in degrees, tile count, tile height as a share of R]. */
const BANDS: Array<[number, number, number]> = [
  [-80, 2, 0.2],
  [-58, 5, 0.32],
  [-36, 8, 0.33],
  [-12, 9, 0.33],
  [12, 9, 0.33],
  [36, 8, 0.33],
  [58, 5, 0.32],
  [80, 2, 0.2],
];

/** The tile the demo preview lands in: front, just below the equator. */
const SLOT = { phi: -12, index: 0 };

const SPIN = 0.16; // radians per second
const PITCH = -10 * (Math.PI / 180);

/**
 * A sphere of thumbnails that turns on its own, slows while hovered, and can be
 * dragged (it keeps the throw and settles back). While `data-hold` is set on the
 * section (Motion sets it during the handoff) it turns the slot to face the
 * viewer and waits, then eases back into its spin when released.
 */
export function Sphere() {
  const section = useRef<HTMLElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  // The register in the reserved tile mirrors the check-in demo above it.
  const [checkedIn, setCheckedIn] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setCheckedIn(root.dataset.demoApplied === "true");
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-demo-applied"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const el = section.current;
    const b = ball.current;
    const g = gallery.current;
    if (!el || !b || !g) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let yaw = 0;
    let pitch = PITCH;
    let velocity = 0;
    let hover = 0;
    let hovering = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let releasedAt = -Infinity;
    let wasHeld = false;
    let frame = 0;
    let inView = false;
    let prev = performance.now();

    const apply = () => {
      b.style.transform = `rotateX(${pitch}rad) rotateY(${yaw}rad)`;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min((now - prev) / 1000, 0.1);
      prev = now;
      const held = el.dataset.hold === "true";
      if (held) {
        const target = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
        yaw += (target - yaw) * (1 - Math.exp(-dt * 8));
        velocity = 0;
        pitch += (PITCH - pitch) * (1 - Math.exp(-dt * 8));
      } else {
        if (wasHeld) releasedAt = now;
        hover += ((hovering ? 1 : 0) - hover) * (1 - Math.exp(-dt * 6));
        const ramp = Math.min(1, (now - releasedAt) / 650);
        if (!dragging) {
          yaw += (reduced ? 0 : SPIN * ramp * (1 - 0.78 * hover) + velocity) * dt;
          velocity *= Math.pow(0.04, dt);
          pitch += (PITCH - pitch) * (1 - Math.exp(-dt * 2));
        }
      }
      wasHeld = held;
      apply();
      if (inView && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame && inView && !document.hidden) {
        prev = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(el);
    const onVisibility = () => start();
    document.addEventListener("visibilitychange", onVisibility);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onEnter = () => {
      hovering = fine;
    };
    const onLeave = () => {
      hovering = false;
    };
    const onDown = (e: PointerEvent) => {
      if (el.dataset.hold === "true" || e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      velocity = 0;
      g.setPointerCapture(e.pointerId);
      g.dataset.dragging = "true";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      yaw += dx * 0.006;
      pitch = Math.max(-0.6, Math.min(0.35, pitch - dy * 0.004));
      velocity = (dx * 0.006) / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      apply();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete g.dataset.dragging;
      velocity = Math.max(-4, Math.min(4, velocity));
      try {
        g.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    };
    g.addEventListener("pointerenter", onEnter);
    g.addEventListener("pointerleave", onLeave);
    g.addEventListener("pointerdown", onDown);
    g.addEventListener("pointermove", onMove);
    g.addEventListener("pointerup", onUp);
    g.addEventListener("pointercancel", onUp);
    apply();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      g.removeEventListener("pointerenter", onEnter);
      g.removeEventListener("pointerleave", onLeave);
      g.removeEventListener("pointerdown", onDown);
      g.removeEventListener("pointermove", onMove);
      g.removeEventListener("pointerup", onUp);
      g.removeEventListener("pointercancel", onUp);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const tiles = [];
  let n = 0;
  for (const [phi, count, height] of BANDS) {
    const ring = 2 * Math.PI * Math.cos((phi * Math.PI) / 180);
    const width = Math.round((ring / count) * 0.84 * 1000) / 1000;
    for (let i = 0; i < count; i += 1) {
      const theta = (360 / count) * i + (phi > 0 ? 12 : 0);
      const isSlot = phi === SLOT.phi && i === SLOT.index;
      tiles.push(
        <div
          key={`${phi}-${i}`}
          className={`orb__tile${isSlot ? " orb__slot" : ""}`}
          style={
            {
              "--th": `${theta.toFixed(2)}deg`,
              "--ph": `${phi}deg`,
              "--w": width,
              "--h": height,
            } as CSSProperties
          }
        >
          {isSlot ? <SitePreview applied={checkedIn} /> : <Poster n={n * 5 + 2} />}
        </div>,
      );
      n += 1;
    }
  }

  return (
    <section ref={section} className="orb" aria-labelledby="orb-title">
      <div className="orb__stage">
        <div className="orb__cap">
          <h2 id="orb-title">
            A library <br />
            that grows
            <br />
            every term.
          </h2>
          <p>
            Every song we sing, with lyrics, scores and part tracks. New
            pieces land the week they are handed out.
          </p>
        </div>
        <div ref={gallery} className="orb__gallery" aria-hidden="true">
          <div ref={ball} className="orb__ball">
            {tiles}
          </div>
        </div>
      </div>
    </section>
  );
}
