import { useEffect } from "react";

export default function useScrollReveal(routeKey) {
  useEffect(() => {
    const isJsdom =
      typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "");
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targets = document.querySelectorAll(
      ".section, .project-card, .timeline-row, .skills__group, .page > *"
    );

    if (isJsdom || reduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => {
        el.classList.remove("sr-item");
        el.classList.add("sr-in");
      });
      return undefined;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("sr-in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      // Elements already near/above initial viewport reveal quickly with subtle stagger
      const stagger = Math.min(idx % 6, 5) * 55;
      el.style.setProperty("--sr-delay", `${stagger}ms`);
      el.classList.add("sr-item");

      if (rect.top < window.innerHeight * 0.92) {
        window.requestAnimationFrame(() => {
          el.classList.add("sr-in");
        });
      } else {
        obs.observe(el);
      }
    });

    return () => obs.disconnect();
  }, [routeKey]);
}
