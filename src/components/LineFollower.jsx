import { useEffect, useRef, useState } from "react";
import "./LineFollower.css";

function sampleTrack(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const y = 36 + clamped * 928;
  const x = 23 + Math.sin(clamped * Math.PI * 3.5) * 8.5;
  const dx = Math.cos(clamped * Math.PI * 3.5) * 8.5 * Math.PI * 3.5;
  const dy = 928;
  const angleDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
  return { x, y, angleDeg };
}

const FULL_PATH_D = (() => {
  const steps = 64;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const { x, y } = sampleTrack(i / steps);
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(" ");
})();

export default function LineFollower() {
  const pathRef = useRef(null);
  const [totalLen, setTotalLen] = useState(960);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (pathRef.current && typeof pathRef.current.getTotalLength === "function") {
      try {
        const len = pathRef.current.getTotalLength();
        if (len > 0) setTotalLen(len);
      } catch {
        // Fallback in jsdom
      }
    }

    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setProgress(p);

      if (window.scrollY > window.innerHeight * 0.65) {
        document.body.classList.add("deep");
      } else {
        document.body.classList.remove("deep");
      }
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const bot = sampleTrack(progress);
  const dashOffset = totalLen * (1 - progress);

  return (
    <div id="lf" className="line-follower" aria-hidden="true">
      <svg
        className="line-follower__svg"
        viewBox="0 0 44 1000"
        preserveAspectRatio="none"
      >
        <path className="line-follower__track" d={FULL_PATH_D} fill="none" />
        <path
          ref={pathRef}
          className="line-follower__active"
          d={FULL_PATH_D}
          fill="none"
          style={{
            strokeDasharray: totalLen,
            strokeDashoffset: dashOffset,
          }}
        />
      </svg>

      <div
        id="bot"
        className="line-follower__bot"
        style={{
          top: `${(bot.y / 1000) * 100}%`,
          left: `${(bot.x / 44) * 100}%`,
          transform: `translate(-50%, -50%) rotate(${-bot.angleDeg.toFixed(1)}deg)`,
        }}
      >
        <svg width="18" height="24" viewBox="0 0 22 28" fill="none">
          <rect
            x="4"
            y="5"
            width="14"
            height="18"
            rx="4"
            fill="#0f1115"
            stroke="#EDEBE6"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <rect x="1.5" y="8" width="2.2" height="5" rx="1" fill="#8a8d94" />
          <rect x="18.3" y="8" width="2.2" height="5" rx="1" fill="#8a8d94" />
          <rect x="1.5" y="16" width="2.2" height="5" rx="1" fill="#8a8d94" />
          <rect x="18.3" y="16" width="2.2" height="5" rx="1" fill="#8a8d94" />
          <line x1="8" y1="11" x2="14" y2="11" stroke="#EDEBE6" strokeOpacity="0.4" />
          <circle className="line-follower__led" cx="11" cy="17" r="2.3" fill="#2b4cf0" />
        </svg>
      </div>
    </div>
  );
}
