import { useEffect, useRef } from "react";

const KEYWORDS = [
  "waseet",
  "mizan",
  "codebuster",
  "taskopia",
  "sakina",
  "nexushr",
  "souq",
  "demitasse",
  "medjust",
  "travler",
  "spatial-3d",
  "slw",
];

export default function SpaceCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const nodes = KEYWORDS.map((label, idx) => {
      const angle = (idx / KEYWORDS.length) * Math.PI * 2;
      const radius = 0.25 + (idx % 3) * 0.11;
      return {
        label,
        x: Math.cos(angle) * radius * 1.35,
        y: Math.sin(angle) * radius,
        z: ((idx * 37) % 100) / 100 - 0.5,
        vx: Math.cos(idx * 1.7) * 0.00014,
        vy: Math.sin(idx * 2.3) * 0.00012,
      };
    });

    const stars = Array.from({ length: 64 }, (_, i) => ({
      x: (((i * 73) % 200) / 100 - 1) * 0.95,
      y: (((i * 131) % 200) / 100 - 1) * 0.95,
      z: ((i * 47) % 100) / 100,
      r: 0.6 + (i % 3) * 0.38,
    }));

    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const onPointerMove = (e) => {
      targetMx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMy = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const render = (time) => {
      mx += (targetMx - mx) * 0.04;
      my += (targetMy - my) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const depth = 0.55 + s.z * 0.85;
        const sx = width * 0.5 + (s.x - mx * 0.03 * depth) * width * 0.55;
        const sy =
          height * 0.5 +
          (s.y - my * 0.03 * depth + Math.sin(time * 0.00028 + s.x * 6) * 0.01) *
            height *
            0.55;
        ctx.fillStyle = `rgba(237, 235, 230, ${0.06 + s.z * 0.1})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const projected = nodes.map((n, i) => {
        n.x += n.vx;
        n.y += n.vy;
        if (Math.abs(n.x) > 0.72) n.vx *= -1;
        if (Math.abs(n.y) > 0.48) n.vy *= -1;

        const rotY = time * 0.000045 + mx * 0.15;
        const rotX = my * 0.1;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const rx = n.x * cosY - n.z * sinY;
        const rz = n.x * sinY + n.z * cosY;
        const ry = n.y * Math.cos(rotX) - rz * Math.sin(rotX);
        const persp = 1 / (1.6 + rz * 0.55);

        return {
          label: n.label,
          px: width * 0.55 + rx * width * 0.82 * persp,
          py: height * 0.5 + ry * height * 0.82 * persp,
          alpha: Math.max(0.08, Math.min(0.32, 0.2 + persp * 0.12 - (i % 2) * 0.03)),
        };
      });

      // Signal-blue constellation edges
      ctx.lineWidth = 0.75;
      for (let i = 0; i < projected.length; i += 1) {
        for (let j = i + 1; j < projected.length; j += 1) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.px - b.px, a.py - b.py);
          const threshold = Math.min(width, height) * 0.32;
          if (dist < threshold) {
            const strength = (1 - dist / threshold) * 0.28;
            ctx.strokeStyle = `rgba(43, 76, 240, ${strength.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
      }

      ctx.font = '10px "JetBrains Mono", monospace';
      for (const p of projected) {
        ctx.fillStyle = `rgba(43, 76, 240, ${Math.min(0.95, p.alpha * 2.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(237, 235, 230, ${Math.min(0.65, p.alpha * 1.4).toFixed(3)})`;
        ctx.fillText(p.label, p.px + 7, p.py + 3);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas id="space" ref={canvasRef} className="space-canvas" aria-hidden="true" />;
}
