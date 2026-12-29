import { Link } from "react-router-dom";
import "./Hero.css";

const HEADLINE_WORDS = [
  "Hi,",
  "I'm",
  "Osama",
  "Riyad,",
  "a",
  "junior",
  "software",
  "engineer.",
];

function Hero() {
  return (
    <section className="hero">
      <p className="mono hero__marker">JUNIOR SOFTWARE ENGINEER · AMMAN, JORDAN</p>
      <h1
        className="hero__headline"
        aria-label="Hi, I'm Osama Riyad, a junior software engineer."
      >
        {HEADLINE_WORDS.map((word, idx) => (
          <span key={`${idx}-${word}`} className="hero__word-mask">
            <span
              className="hero__word"
              style={{ animationDelay: `${80 + idx * 48}ms` }}
            >
              {word}
              {idx < HEADLINE_WORDS.length - 1 ? "\u00A0" : ""}
            </span>
          </span>
        ))}
        <span className="hero__caret" aria-hidden="true" />
      </h1>
      <p className="hero__sub">
        I&apos;m a Computer Engineering graduate from Jordan University of Science and Technology,
        most recently an Odoo development intern at Leading Point Software. I like working close
        to the seams — where an LLM meets a real system, where a script becomes a tool someone
        else can rely on.
      </p>
      <div className="hero__actions">
        <Link className="hero__cta hero__cta--primary" to="/projects">
          View Projects
        </Link>
        <Link className="hero__cta" to="/contact">
          Get in Touch
        </Link>
      </div>
    </section>
  );
}

export default Hero;
