"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/*
 * All scroll choreography for the landing page, modelled on the original's timings:
 * Lenis smooth scroll (default lerp 0.1) ticked by GSAP and feeding ScrollTrigger,
 * then one function per section. Values that look arbitrary (0.58, 0.66, 3.7 + 0.25n,
 * 1.2H + 0.08iH …) are the measured ones.
 */

declare global {
  interface Window {
    lenis?: Lenis;
  }
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const cleanups: Array<() => void> = [];
    const listen = (target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };
    const q = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) => scope.querySelector<T & Element>(sel) as T | null;
    const qa = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) => Array.from(scope.querySelectorAll(sel)) as T[];
    const observe = (els: Element[], cb: IntersectionObserverCallback, opts?: IntersectionObserverInit) => {
      const io = new IntersectionObserver(cb, opts);
      els.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
      return io;
    };

    /* Smooth scroll ---------------------------------------------------------- */
    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({ autoRaf: false });
      const raf = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(raf);
      lenis.on("scroll", ScrollTrigger.update);
      window.lenis = lenis;
      cleanups.push(() => {
        gsap.ticker.remove(raf);
        lenis?.destroy();
        delete window.lenis;
      });
    }

    /* Nav: frosted once scrolled. As on the original it stays put on desktop,
       and on phones slides away going down and returns going up. ------------- */
    const navbar = () => {
      const nav = q("[data-nav]");
      if (!nav) return;
      let last = window.scrollY;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: () => {
          const y = window.scrollY;
          nav.toggleAttribute("data-scrolled", y > 8);
          if (window.matchMedia("(max-width: 767px)").matches) {
            const open = nav.getAttribute("data-menu-open") === "true";
            if (y > last + 4 && y > 160 && !open) nav.setAttribute("data-hidden", "true");
            else if (y < last - 4 || y <= 160) nav.removeAttribute("data-hidden");
          } else nav.removeAttribute("data-hidden");
          last = y;
        },
      });
    };

    /* Live previews only animate while their section is near the screen ------ */
    const liveZones = () => {
      observe(
        qa("[data-live-zone]"),
        (entries) => entries.forEach((e) => ((e.target as HTMLElement).dataset.inview = String(e.isIntersecting))),
        { rootMargin: "120px" },
      );
    };

    /* 1. Hero wall: scale 1→0.8, veil, headline; wall leans toward the pointer */
    const hero = () => {
      const section = q(".wall");
      const grid = q(".wall__grid");
      const veil = q(".wall__vignette");
      const message = q(".wall__message");
      if (!section || !grid || !veil || !message) return;
      gsap.set(grid, { transformOrigin: "50% 50%", scale: 1, opacity: 1 });
      gsap.set(veil, { opacity: 0 });
      gsap.set(message, { autoAlpha: 0, y: 26 });
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true },
        })
        .to(grid, { scale: 0.8, duration: 0.58 })
        .to(veil, { opacity: 1, duration: 0.2 }, 0.66)
        .to(message, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.78);

      if (!window.matchMedia("(pointer: fine)").matches) return;
      const x = gsap.quickTo(grid, "x", { duration: 0.7, ease: "power3" });
      const y = gsap.quickTo(grid, "y", { duration: 0.7, ease: "power3" });
      const ry = gsap.quickTo(grid, "rotationY", { duration: 0.9, ease: "power3" });
      const rx = gsap.quickTo(grid, "rotationX", { duration: 0.9, ease: "power3" });
      listen(
        window,
        "pointermove",
        ((e: PointerEvent) => {
          const t = (e.clientX / window.innerWidth) * 2 - 1;
          const r = (e.clientY / window.innerHeight) * 2 - 1;
          x(26 * t);
          y(16 * r);
          ry(5 * t);
          rx(-(3.5 * r));
        }) as EventListener,
        { passive: true },
      );
    };

    /* 3. Step one: spread the deck, then deal the plans ----------------------- */
    const steps = () => {
      const section = q(".how");
      const intro = q(".how__head--intro");
      const step = q(".how__head--step");
      const stage = q(".how__plans");
      const grid = q(".plan-grid--deal");
      if (!section || !intro || !step || !stage || !grid) return;
      const cards = qa(".journey", section);
      const plans = qa(".plan", grid);
      const positions = mobile ? [-28, 24, 76, 128] : [14, 38, 62, 86];
      const rotations = mobile ? [-9, -3, 3, 9] : [-15, -7.5, 7.5, 15];
      const narrow = () => window.matchMedia("(max-width: 899px)").matches;
      const state = { h: 0 };

      const fit = () => {
        if (stage.dataset.shown !== "true") return;
        stage.style.top = `${Math.round(step.offsetTop + step.offsetHeight + Math.max(12, 0.025 * window.innerHeight))}px`;
        grid.style.setProperty("--plan-fit", "1");
        const s = Math.min(1, stage.clientHeight / Math.max(1, grid.offsetHeight), stage.clientWidth / Math.max(1, grid.offsetWidth));
        grid.style.setProperty("--plan-fit", s.toFixed(3));
        const middle = plans[Math.floor(plans.length / 2)];
        plans.forEach((p) => (p.dataset.dealX = String(middle ? middle.offsetLeft - p.offsetLeft : 0)));
      };

      const draw = () => {
        const h = state.h;
        const vw = window.innerWidth;
        const t = range(h, 0, 1);
        const r = range(h, 3, 3.8);
        cards.forEach((card, o) => {
          const l = range(h, 1 + 0.15 * o, 2 + 0.15 * o);
          const s = positions[o] / 100 - 0.5;
          const d = s * vw * t + Math.sign(s) * vw * 0.32 * r;
          const c = rotations[o] * t * (1 - l);
          card.style.transform = `translate(-50%, -50%) translate3d(${d}px, 0, 0) rotate(${c}deg) scale(${(1 - 0.2 * r).toFixed(3)})`;
          card.style.opacity = (1 - r).toFixed(3);
          card.style.visibility = r >= 1 ? "hidden" : "";
        });

        const visible = h >= 3.2;
        stage.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        if (stage.dataset.shown !== "true") {
          stage.dataset.shown = "true";
          fit();
        }

        if (narrow()) {
          const shown = plans.map((_, i) => easeOutCubic(range(h, 3.2 + 0.85 * i, 3.2 + 0.85 * i + 0.75)));
          plans.forEach((p, i) => {
            const k = shown[i];
            const above = shown.slice(i + 1).reduce((a, b) => a + b, 0);
            p.style.transformOrigin = k < 1 ? "50% 100%" : "50% 0";
            p.style.transform = `perspective(1100px) translate3d(0, calc(${((1 - k) * 42).toFixed(2)}% - ${(12 * above).toFixed(1)}px), ${(-(220 * (1 - k))).toFixed(1)}px) rotateX(${((1 - k) * 62).toFixed(2)}deg) scale(${(1 - 0.04 * above).toFixed(3)})`;
            p.style.opacity = Math.min(1, 2.2 * k).toFixed(3);
          });
          return;
        }
        const rise = easeOutCubic(range(h, 3.2, 3.95));
        plans.forEach((p, i) => {
          const n = i !== plans.length - 1 ? 1 : 0;
          const a = easeOutCubic(range(h, 3.7 + 0.25 * n, 4.45 + 0.25 * n));
          const o = 1 - a;
          const dealX = Number(p.dataset.dealX || 0);
          const l = Math.sign(-dealX);
          const d = (i - 1) * o;
          p.style.transformOrigin = "50% 60%";
          p.style.transform = `perspective(1400px) translate3d(${(dealX * o).toFixed(1)}px, ${((1 - rise) * 170 - 10 * d).toFixed(1)}px, ${(-(380 * (1 - rise)) + 24 * d).toFixed(1)}px) rotateX(${((1 - rise) * 34).toFixed(2)}deg) rotateY(${(-(20 * l) * o).toFixed(2)}deg) rotateZ(${(4 * l * o).toFixed(2)}deg)`;
          p.style.opacity = Math.min(1, 1.8 * rise).toFixed(3);
          p.style.zIndex = String(i + 1);
        });
      };

      gsap.to(state, {
        h: 6,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${6 * window.innerHeight}`,
          scrub: 0.6,
          onRefresh: () => {
            fit();
            draw();
          },
        },
      });
      draw();
      document.fonts?.ready.then(() => {
        fit();
        draw();
      });

      gsap
        .timeline({ scrollTrigger: { trigger: section, start: "top top", end: () => `+=${6 * window.innerHeight}`, scrub: true } })
        .set(intro, { opacity: 1, y: 0 }, 0)
        .to(intro, { opacity: 0, y: -46, ease: "none", duration: 0.5 }, 0.9)
        .fromTo(step, { opacity: 0, y: 34 }, { opacity: 1, y: 0, ease: "none", duration: 0.9 }, 3)
        .to(step, { opacity: 0, ease: "none", duration: 0.3 }, 5.7);
    };

    /* 4–5. Marquee, the chip that grows to full screen, the horizontal rail ---- */
    const marqueeAndRail = () => {
      const strip = q(".strip");
      const track = q(".strip__track");
      const pin = q(".chip--pin");
      const rail = q(".rail");
      const wrapper = q(".rail__track");
      const clone = q(".pinclone");
      if (!strip || !track || !pin || !rail || !wrapper || !clone) return;

      gsap.set(track, { x: 0, y: 0, xPercent: -75, yPercent: -50, scale: mobile ? 2.3 : 1 });
      ScrollTrigger.create({
        trigger: strip,
        start: "top bottom",
        end: "top top",
        scrub: true,
        onUpdate: (self) => gsap.set(track, { xPercent: -75 + 25 * self.progress }),
      });

      if (mobile) {
        const drop = q(".rail__drop");
        if (!drop) return;
        const measure = () => {
          const d = drop.getBoundingClientRect();
          const c = pin.getBoundingClientRect();
          return { y: c.top + c.height / 2 - d.top - d.height / 2, scale: (2.3 * pin.offsetWidth) / Math.max(1, d.width) };
        };
        gsap.set(drop, { visibility: "hidden" });
        gsap.fromTo(
          drop,
          { y: () => measure().y, scale: () => measure().scale, rotation: -5 },
          {
            y: 0,
            scale: 1,
            rotation: 0,
            ease: "none",
            scrollTrigger: {
              trigger: strip,
              start: "top top",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const on = self.progress > 0;
                gsap.set(drop, { visibility: on ? "visible" : "hidden" });
                gsap.set(pin, { opacity: on ? 0 : 1 });
              },
            },
          },
        );
        return;
      }

      let active = false;
      let from: { left: number; top: number; width: number; height: number } | null = null;
      let grow: gsap.core.Tween | null = null;
      const activate = () => {
        if (active) return;
        const r = pin.getBoundingClientRect();
        const w = pin.offsetWidth;
        const h = pin.offsetHeight;
        from = { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h };
        gsap.set(clone, { ...from, rotation: -5, xPercent: 0, autoAlpha: 1 });
        gsap.set(pin, { opacity: 0 });
        active = true;
      };
      const deactivate = () => {
        if (!active) return;
        grow?.kill();
        grow = null;
        gsap.set(clone, { autoAlpha: 0 });
        gsap.set(pin, { opacity: 1 });
        gsap.set(wrapper, { xPercent: 0 });
        active = false;
      };
      const ensureGrow = () => {
        if (grow || !active || !from) return;
        const ratio = pin.offsetWidth / Math.max(1, pin.offsetHeight);
        const height = window.innerWidth / ratio;
        grow = gsap.fromTo(
          clone,
          { ...from, rotation: -5 },
          { left: 0, top: (window.innerHeight - height) / 2, width: window.innerWidth, height, rotation: 0, duration: 1, ease: "none", paused: true },
        );
      };
      ScrollTrigger.create({ trigger: strip, start: "top top", onEnter: activate, onEnterBack: activate, onLeaveBack: deactivate });
      ScrollTrigger.create({
        trigger: rail,
        start: "top 50%",
        end: () => `+=${5.5 * window.innerHeight}`,
        onLeaveBack: () => {
          if (grow) {
            grow.progress(0);
            grow.kill();
            grow = null;
          }
          gsap.set(wrapper, { xPercent: 0 });
          gsap.set(clone, { xPercent: 0 });
        },
        onUpdate: (self) => {
          const t = self.progress;
          activate();
          ensureGrow();
          if (t <= 0.2) {
            gsap.set(wrapper, { xPercent: 0 });
            gsap.set(clone, { xPercent: 0 });
            grow?.progress(t / 0.2);
          } else {
            grow?.progress(1);
            const e = Math.min(1, (t - 0.2) / 0.75);
            gsap.set(wrapper, { xPercent: -66.67 * e });
            gsap.set(clone, { xPercent: -200 * e });
          }
        },
      });
    };

    /* 6. Handoff: caption in the gap, the preview flies into the sphere -------- */
    const handoff = () => {
      const rail = q(".rail");
      const copy = q(".handoff__copy");
      const frame = q(".handoff__frame");
      const orb = q(".orb");
      const slot = q(".orb__slot");
      const media = q(".rail__track > .rail__slide:last-child .chip--frame");
      if (!rail || !copy || !frame || !orb || !slot || !media) return;
      if (mobile) {
        orb.dataset.hold = "false";
        return;
      }
      const vh = () => window.innerHeight;
      const start = () => rail.offsetTop + rail.offsetHeight - vh() + 0.05 * vh();
      const end = () => orb.offsetTop + 1.4 * vh();
      orb.dataset.hold = "true";
      const LANDED = 0.68;

      const update = (t: number) => {
        const show = Math.min(range(t, 0.08, 0.22), 1 - range(t, 0.5, 0.62));
        gsap.set(copy, { opacity: show, x: (1 - range(t, 0.08, 0.22)) * -18 });
        // Once the frame has landed (fly ends at 0.68) the slot takes over and the
        // sphere is released to spin, carrying the preview with it.
        if (t <= 0 || t >= LANDED) {
          gsap.set(frame, { autoAlpha: 0 });
          orb.dataset.hold = t >= LANDED ? "false" : "true";
          if (t >= LANDED) delete slot.dataset.empty;
          return;
        }
        orb.dataset.hold = "true";
        const shift = window.scrollY - start();
        const m = media.getBoundingClientRect();
        const a = { left: m.left, top: m.top + shift, width: m.width, height: m.height };
        const s = slot.getBoundingClientRect();
        // Measured on the original: the frame first settles to ~77% in place while the
        // caption shows, then flies into the sphere's slot and sits there by ~2/3.
        const settle = easeInOut(range(t, 0.05, 0.5));
        const fly = easeInOut(range(t, 0.5, 0.68));
        const vw = window.innerWidth;
        const scale = 1 - 0.23 * settle;
        const cx = a.left + a.width / 2 - 0.03 * vw * settle;
        const cy = a.top + a.height / 2 + 0.05 * vh() * settle;
        const mid = { left: cx - (a.width * scale) / 2, top: cy - (a.height * scale) / 2, width: a.width * scale, height: a.height * scale };
        gsap.set(frame, {
          autoAlpha: 1,
          left: mid.left + (s.left - mid.left) * fly,
          top: mid.top + (s.top - mid.top) * fly,
          width: mid.width + (s.width - mid.width) * fly,
          height: mid.height + (s.height - mid.height) * fly,
        });
        slot.dataset.empty = "true";
      };
      ScrollTrigger.create({
        start,
        end,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
        onLeave: () => update(1),
        onLeaveBack: () => update(0),
      });
    };

    /* 8. Savings: header and monitor drift in with a stagger ------------------- */
    const reveals = () => {
      const section = q(".save");
      if (!section) return;
      const items = qa("[data-reveal]", section);
      const top = section.getBoundingClientRect().top;
      const framed = items.filter((el) => el.getBoundingClientRect().top - top < 0.92 * window.innerHeight);
      const below = items.filter((el) => !framed.includes(el));
      const from = { opacity: 0.1, y: (i: number) => 34 * (1 + (i % 3) * 0.32), x: (i: number) => (i % 2 ? -10.2 : 10.2), scale: 0.97 };
      if (framed.length) {
        gsap.set(framed, from);
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        tl.to(framed, { opacity: 1, y: 0, x: 0, scale: 1, duration: 0.36, stagger: { amount: 0.2 } }, 0);
        tl.timeScale(0.3);
        const io = observe(
          [section],
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io.disconnect();
              tl.play();
            }
          },
          { rootMargin: "0px 0px -25% 0px" },
        );
      }
      if (below.length) {
        gsap.set(below, from);
        const io = observe(
          below,
          (entries) =>
            entries.forEach((e) => {
              if (!e.isIntersecting) return;
              io.unobserve(e.target);
              gsap.to(e.target, { opacity: 1, y: 0, x: 0, scale: 1, duration: 0.7, ease: "power3.out" });
            }),
          { threshold: 0.15 },
        );
      }
    };

    /* 9. Spinning card tunnels ------------------------------------------------- */
    const stacks = () => {
      qa("[data-stack]").forEach((inner) => {
        const content = q(".content", inner);
        if (!content) return;
        const cards = qa(".card", content);
        const N = cards.length;
        const H = window.innerHeight;
        const W = window.innerWidth;
        const variant = inner.dataset.stack;
        const toggle = (on: boolean) => () => gsap.set(content, { opacity: on ? 1 : 0 });
        const trigger = (startAt: string, endAt: string) => ({
          trigger: inner,
          start: startAt,
          end: endAt,
          scrub: true,
          onEnter: toggle(true),
          onEnterBack: toggle(true),
          onLeave: toggle(false),
          onLeaveBack: toggle(false),
        });
        if (variant === "2") {
          content.style.transform = "rotate3d(1, 0, 0, 55deg) rotate3d(0, 1, 0, 30deg)";
          content.style.opacity = "0";
          gsap
            .timeline({ defaults: { ease: "sine.inOut" }, scrollTrigger: trigger(mobile ? "top 80%" : "top center", "+=150%") })
            .fromTo(cards, { z: (i) => -1.2 * H - 0.08 * i * H }, { z: (i) => 3 * H + (N - i - 1) * 0.08 * H }, 0)
            .fromTo(cards, { rotationZ: -130 }, { rotationZ: 360, stagger: 0.006 }, 0);
        } else {
          content.style.transform = "rotate3d(1, 0, 0, 25deg) rotate3d(0, 1, 0, -50deg) rotate3d(0, 0, 1, 25deg)";
          content.style.opacity = "0";
          gsap
            .timeline({
              defaults: { ease: "power1" },
              scrollTrigger: trigger(mobile ? "top 88%" : "top center", mobile ? "+=80%" : "+=150%"),
            })
            .fromTo(cards, { z: (i) => (-2.5 * W) / 2 - 0.07 * i * W }, { z: (i) => 2.5 * W + (N - i - 1) * 0.07 * W }, 0)
            .fromTo(cards, { rotationZ: 10 }, { rotationX: 20, rotationZ: 280, yPercent: -100, stagger: 0.005 }, 0);
        }
      });
    };

    /* 10. Category cards fold away as they leave the top ---------------------- */
    const introCards = () => {
      qa(".cats .cat").forEach((card) =>
        gsap.to(card, {
          ease: "power1.in",
          startAt: { transformOrigin: "100% 50%", filter: "brightness(70%)" },
          rotationX: -60,
          yPercent: -45,
          z: -50,
          filter: "brightness(0%)",
          scrollTrigger: { trigger: card, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
        }),
      );
    };

    /* Tool tiles lean toward the pointer and only float while on screen -------- */
    const tools = () => {
      const list = q(".tools__list");
      if (!list) return;
      list.dataset.idle = "off";
      observe([list], ([e]) => (list.dataset.idle = e.isIntersecting ? "on" : "off"), { rootMargin: "120px" });
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      let frame = 0;
      const set = (x: number, y: number) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          list.style.setProperty("--tx", x.toFixed(3));
          list.style.setProperty("--ty", y.toFixed(3));
        });
      };
      listen(list, "pointermove", ((e: PointerEvent) => {
        const r = list.getBoundingClientRect();
        set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)));
      }) as EventListener, { passive: true });
      listen(list, "pointerleave", () => set(0, 0));
      cleanups.push(() => cancelAnimationFrame(frame));
    };

    /* Testimonial columns stop scrolling while off screen ---------------------- */
    const reviews = () => {
      const section = q("[data-testimonials]");
      if (!section) return;
      observe([section], ([e]) => section.toggleAttribute("data-marquee-off", !e.isIntersecting), { threshold: 0 });
    };

    const ctx = gsap.context(() => {
      navbar();
      liveZones();
      tools();
      reviews();
      if (reduced) return;
      hero();
      steps();
      marqueeAndRail();
      handoff();
      reveals();
      stacks();
      introCards();
    });

    /* Loader: let the mark finish its 0.6s entrance, then fade out once ready -- */
    let loaderTimer = 0;
    const finish = () => {
      ScrollTrigger.refresh();
      lenis?.resize();
      if (root.dataset.loader === "on") {
        loaderTimer = window.setTimeout(() => (root.dataset.loader = "out"), Math.max(0, 650 - performance.now()));
      }
    };
    (document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(() => requestAnimationFrame(finish)));

    return () => {
      window.clearTimeout(loaderTimer);
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
