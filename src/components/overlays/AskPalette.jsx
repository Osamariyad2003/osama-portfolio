import { useEffect, useRef, useState } from "react";
import { ASK_SUGGESTIONS, queryPortfolioCorpus } from "../../data/choreography.js";
import "./AskPalette.css";

export default function AskPalette({ open, onClose, onApplyFilter }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  const runQuery = (qText) => {
    const res = queryPortfolioCorpus(qText);
    if (!res) return;
    setQuery(qText);
    setResult(res);
    if (res.filterLabel && res.matchSlugs.length > 0) {
      onApplyFilter(res);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runQuery(query);
  };

  return (
    <div
      id="ask"
      className="ask-modal open"
      role="dialog"
      aria-modal="true"
      aria-label="Ask Osama's portfolio assistant"
      onClick={onClose}
    >
      <div className="ask-modal__box" onClick={(e) => e.stopPropagation()}>
        <form className="ask-modal__form" onSubmit={handleSubmit}>
          <span className="ask-modal__prompt mono" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            className="ask-modal__input"
            placeholder="Ask about AI, RAG, PayPal escrow, Odoo 18, Three.js, Flutter…"
            aria-label="Ask a question about Osama's projects"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="ask-modal__esc mono"
            onClick={onClose}
          >
            ESC
          </button>
        </form>

        <div className="ask-modal__chips">
          {ASK_SUGGESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ask-modal__chip mono"
              onClick={() => runQuery(item.prompt)}
            >
              {item.prompt}
            </button>
          ))}
        </div>

        {result && (
          <div className="ask-modal__ans">
            <p className="ask-modal__ans-text">{result.answer}</p>
            {result.matchSlugs?.length > 0 && (
              <div className="ask-modal__ans-foot mono">
                <span>
                  HIGHLIGHTED: {result.matchSlugs.length} MATCHING PROJECTS
                </span>
                <a
                  href="#work"
                  className="ask-modal__jump"
                  onClick={onClose}
                >
                  View highlighted cards ↓
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
