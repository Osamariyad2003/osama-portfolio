import { EXPERIENCE, EDUCATION } from "../data/experience.js";
import SKILLS from "../data/skills.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Resume.css";

function Resume() {
  useDocumentTitle("Resume");

  return (
    <div className="page resume-page">
      <div className="resume-page__header">
        <h1 className="eyebrow">Resume</h1>
        <a
          className="mono resume-page__download"
          href={`${import.meta.env.BASE_URL}resume.pdf`}
          download
        >
          Download PDF <span aria-hidden="true">↓</span>
        </a>
      </div>

      <div className="resume-page__block">
        <h2 className="mono resume-page__heading">Experience</h2>
        <ul className="resume-page__list">
          {EXPERIENCE.map((item) => (
            <li key={`${item.org}-${item.date}-${item.title}`} className="resume-page__entry">
              <div className="resume-page__entry-head">
                <h3>{item.title}</h3>
                <p className="mono">{item.date}</p>
              </div>
              <p className="resume-page__entry-org">{item.org}</p>
              <p className="resume-page__entry-desc">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="resume-page__block">
        <h2 className="mono resume-page__heading">Education</h2>
        <ul className="resume-page__list">
          {EDUCATION.map((item) => (
            <li key={`${item.org}-${item.date}-${item.title}`} className="resume-page__entry">
              <div className="resume-page__entry-head">
                <h3>{item.title}</h3>
                <p className="mono">{item.date}</p>
              </div>
              <p className="resume-page__entry-org">{item.org}</p>
              <p className="resume-page__entry-desc">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="resume-page__block">
        <h2 className="mono resume-page__heading">Skills</h2>
        <div className="resume-page__skills">
          {SKILLS.map((group) => (
            <div key={group.category}>
              <p className="mono resume-page__skill-category">{group.category}</p>
              <p className="resume-page__skill-items">{group.items.join(", ")}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Resume;
