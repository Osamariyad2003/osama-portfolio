import { useEffect } from "react";

const MAGNETIC_SELECTOR = ".hero__cta, .contact-cta__button, .rail__tool-btn";

// Pointer-driven micro-interactions via a single delegated listener:
//  - Project cards: 3D tilt + cursor-following spotlight (CSS vars --rx/--ry/--mx/--my)
//  - Buttons: subtle magnetic pull toward the cursor (CSS `translate`)
export default function useMicroInteractions() {
  useEffect(() => {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) {
      return undefined;
    }
    if (!window.matchMedia) return undefined;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return undefined;

    let activeCard = null;
    let activeMag = null;
    let lastEvent = null;
    let rafId = 0;

    const resetCard = (card) => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    };

    const resetMag = (el) => {
      el.style.translate = "";
    };

    const apply = () => {
      rafId = 0;
      const e = lastEvent;
      if (!e) return;
      const target = e.target instanceof Element ? e.target : null;

      const card = target ? target.closest(".project-card") : null;
      if (card !== activeCard) {
        if (activeCard) resetCard(activeCard);
        activeCard = card;
      }
      if (card) {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const px = x / Math.max(1, r.width) - 0.5;
        const py = y / Math.max(1, r.height) - 0.5;
        card.style.setProperty("--mx", `${x.toFixed(0)}px`);
        card.style.setProperty("--my", `${y.toFixed(0)}px`);
        card.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(px * 6).toFixed(2)}deg`);
      }

      const mag = target ? target.closest(MAGNETIC_SELECTOR) : null;
      if (mag !== activeMag) {
        if (activeMag) resetMag(activeMag);
        activeMag = mag;
      }
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
        mag.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      }
    };

    const onMove = (e) => {
      lastEvent = e;
      if (!rafId) rafId = window.requestAnimationFrame(apply);
    };

    const onLeave = () => {
      if (activeCard) resetCard(activeCard);
      if (activeMag) resetMag(activeMag);
      activeCard = null;
      activeMag = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
}
