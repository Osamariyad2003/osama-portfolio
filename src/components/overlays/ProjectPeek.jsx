import { useEffect, useRef, useState } from "react";
import PROJECTS from "../../data/projects.json";
import { PROJECT_META } from "../../data/choreography.js";
import { resolveAssetUrl } from "../../utils/url.js";
import "./ProjectPeek.css";

export default function ProjectPeek({ hoveredSlug }) {
  const peekRef = useRef(null);
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });
  const [failedBySlug, setFailedBySlug] = useState({});

  useEffect(() => {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) {
      return undefined;
    }

    let rafId = 0;
    const onMove = (e) => {
      pointerRef.current.tx = e.clientX;
      pointerRef.current.ty = e.clientY;
    };

    const tick = () => {
      const p = pointerRef.current;
      p.cx += (p.tx - p.cx) * 0.17;
      p.cy += (p.ty - p.cy) * 0.17;
      if (peekRef.current) {
        const maxX = Math.max(0, window.innerWidth - 340);
        const x = Math.min(maxX, p.cx + 22);
        const y = Math.max(16, p.cy - 110);
        peekRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const project = hoveredSlug
    ? PROJECTS.find((p) => p.slug === hoveredSlug)
    : null;
  const meta = project ? PROJECT_META[project.slug] || {} : {};
  const firstShot = project?.screenshots?.[0]
    ? resolveAssetUrl(project.screenshots[0])
    : "";
  const showImg = Boolean(project && firstShot && !failedBySlug[project.slug]);

  return (
    <div
      id="peek"
      ref={peekRef}
      className={`project-peek${project ? " is-on" : ""}`}
      aria-hidden="true"
    >
      <div className="project-peek__frame">
        {showImg ? (
          <img
            src={firstShot}
            alt=""
            className="project-peek__img"
            onError={() =>
              setFailedBySlug((prev) => ({ ...prev, [project.slug]: true }))
            }
          />
        ) : project ? (
          <div className="project-peek__fallback">
            <span className="mono project-peek__cat">
              {meta.category || "PROJECT PREVIEW"}
            </span>
            <strong>{project.name}</strong>
          </div>
        ) : null}

        {project && (
          <div className="project-peek__hud mono">
            <span>{project.slug}</span>
            <span>{(project.stack || []).slice(0, 2).join(" · ")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
