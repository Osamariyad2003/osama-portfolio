import { useEffect, useRef, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import PROJECTS from "../data/projects.json";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import {
  getYouTubeEmbedUrl,
  isSafeHttpUrl,
  resolveAssetUrl,
} from "../utils/url.js";
import "./ProjectDetail.css";

function ProjectDetail() {
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.slug === slug);
  const [lightboxState, setLightboxState] = useState({ slug: null, index: null });
  const [failedBySlug, setFailedBySlug] = useState({});
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const triggerButtonRef = useRef(null);

  useDocumentTitle(project ? project.name : "Projects");

  const screenshots = Array.isArray(project?.screenshots) ? project.screenshots : [];
  const features = Array.isArray(project?.features) ? project.features : [];
  const stack = Array.isArray(project?.stack) ? project.stack : [];

  const activeIndex = lightboxState.slug === slug ? lightboxState.index : null;
  const lightboxOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < screenshots.length;

  const failedIndices = failedBySlug[slug] ?? {};
  const videoEmbedUrl = getYouTubeEmbedUrl(project?.video);
  const githubUrl = isSafeHttpUrl(project?.github) ? project.github : null;
  const demoUrl = isSafeHttpUrl(project?.demo) ? project.demo : null;
  const videoUrl = isSafeHttpUrl(project?.video) ? project.video : null;

  function closeLightbox() {
    setLightboxState({ slug: null, index: null });
    requestAnimationFrame(() => {
      triggerButtonRef.current?.focus();
    });
  }

  const openLightbox = (index, buttonEl) => {
    triggerButtonRef.current = buttonEl;
    setLightboxState({ slug, index });
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setLightboxState({ slug: null, index: null });
        requestAnimationFrame(() => {
          triggerButtonRef.current?.focus();
        });
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        return;
      }

      if (screenshots.length <= 1) return;

      if (event.key === "ArrowRight") {
        setLightboxState((prev) => ({
          slug,
          index: ((prev.index ?? 0) + 1) % screenshots.length,
        }));
      } else if (event.key === "ArrowLeft") {
        setLightboxState((prev) => ({
          slug,
          index: ((prev.index ?? 0) - 1 + screenshots.length) % screenshots.length,
        }));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, screenshots.length, slug]);

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const markScreenshotFailed = (index) => {
    setFailedBySlug((prev) => ({
      ...prev,
      [slug]: { ...(prev[slug] ?? {}), [index]: true },
    }));
  };

  return (
    <div className="page project-detail">
      <Link className="mono project-detail__back" to="/projects">
        ← All Projects
      </Link>

      <h1 className="project-detail__name">{project.name}</h1>
      <p className="project-detail__tagline">{project.tagline}</p>

      <div className="project-detail__links">
        {githubUrl && (
          <a
            className="mono project-detail__link"
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">→</span>
          </a>
        )}
        {demoUrl ? (
          <a
            className="mono project-detail__link"
            href={demoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Live Demo <span aria-hidden="true">→</span>
          </a>
        ) : (
          <span className="mono project-detail__link project-detail__link--disabled">
            Live Demo — not deployed
          </span>
        )}
        {videoUrl && (
          <a
            className="mono project-detail__link"
            href={videoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Watch Demo <span aria-hidden="true">→</span>
          </a>
        )}
      </div>

      <dl className="project-detail__sections">
        <div className="project-detail__section">
          <dt className="eyebrow">Overview</dt>
          <dd>{project.overview}</dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">Problem</dt>
          <dd>{project.problem}</dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">Architecture</dt>
          <dd>{project.architecture}</dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">Features</dt>
          <dd>
            <ul className="project-detail__list">
              {features.map((feature, index) => (
                <li key={`${index}-${feature}`}>{feature}</li>
              ))}
            </ul>
          </dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">Tech Stack</dt>
          <dd>
            <ul className="project-detail__tags">
              {stack.map((tag, index) => (
                <li key={`${index}-${tag}`} className="mono">
                  {tag}
                </li>
              ))}
            </ul>
          </dd>
        </div>

        {videoEmbedUrl && (
          <div className="project-detail__section">
            <dt className="eyebrow">Demo Video</dt>
            <dd>
              <div className="project-detail__video">
                <iframe
                  src={videoEmbedUrl}
                  title={`${project.name} demo video`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </dd>
          </div>
        )}

        <div className="project-detail__section">
          <dt className="eyebrow">Screenshots</dt>
          <dd>
            {screenshots.length ? (
              <div className="project-detail__screenshots">
                {screenshots.map((src, index) =>
                  failedIndices[index] ? (
                    <div
                      key={`${index}-${src}`}
                      className="mono project-detail__screenshot-fallback"
                      role="img"
                      aria-label={`${project.name} screenshot ${index + 1} unavailable`}
                    >
                      Screenshot {index + 1} unavailable
                    </div>
                  ) : (
                    <button
                      key={`${index}-${src}`}
                      type="button"
                      className="project-detail__screenshot-btn"
                      onClick={(e) => openLightbox(index, e.currentTarget)}
                      aria-label={`View ${project.name} screenshot ${index + 1} full size`}
                    >
                      <img
                        src={resolveAssetUrl(src)}
                        alt={`${project.name} screenshot ${index + 1}`}
                        loading="lazy"
                        onError={() => markScreenshotFailed(index)}
                      />
                    </button>
                  )
                )}
              </div>
            ) : (
              <p className="project-detail__empty">Screenshots coming soon.</p>
            )}
          </dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">Challenges</dt>
          <dd>{project.challenges}</dd>
        </div>

        <div className="project-detail__section">
          <dt className="eyebrow">What I Learned</dt>
          <dd>{project.learned}</dd>
        </div>
      </dl>

      {lightboxOpen && (
        <div
          ref={dialogRef}
          className="project-detail__lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} screenshot ${activeIndex + 1} of ${screenshots.length}`}
          onClick={closeLightbox}
        >
          <button
            ref={closeButtonRef}
            type="button"
            className="project-detail__lightbox-close"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label="Close"
          >
            ×
          </button>

          {screenshots.length > 1 && (
            <button
              type="button"
              className="project-detail__lightbox-nav project-detail__lightbox-nav--prev"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxState((prev) => ({
                  slug,
                  index: ((prev.index ?? 0) - 1 + screenshots.length) % screenshots.length,
                }));
              }}
              aria-label="Previous screenshot"
            >
              ←
            </button>
          )}

          <img
            key={`${slug}-${activeIndex}`}
            className="project-detail__lightbox-img"
            src={resolveAssetUrl(screenshots[activeIndex])}
            alt={`${project.name} screenshot ${activeIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />

          {screenshots.length > 1 && (
            <button
              type="button"
              className="project-detail__lightbox-nav project-detail__lightbox-nav--next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxState((prev) => ({
                  slug,
                  index: ((prev.index ?? 0) + 1) % screenshots.length,
                }));
              }}
              aria-label="Next screenshot"
            >
              →
            </button>
          )}

          {screenshots.length > 1 && (
            <p className="mono project-detail__lightbox-count">
              {activeIndex + 1} / {screenshots.length}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default ProjectDetail;
