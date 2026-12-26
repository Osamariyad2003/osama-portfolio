import CERTIFICATIONS from "../data/certifications.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { isSafeHttpUrl } from "../utils/url.js";
import "./Certifications.css";

function Certifications() {
  useDocumentTitle("Certifications");

  return (
    <div className="page certifications-page">
      <h1 className="eyebrow">Certifications</h1>

      {CERTIFICATIONS.length ? (
        <ul className="certifications-page__list">
          {CERTIFICATIONS.map((cert) => (
            <li
              key={`${cert.issuer}-${cert.date}-${cert.name}`}
              className="certifications-page__item"
            >
              <div>
                <h2>{cert.name}</h2>
                <p className="certifications-page__issuer">
                  {cert.issuer} · {cert.date}
                </p>
              </div>
              {isSafeHttpUrl(cert.credentialUrl) && (
                <a
                  className="mono certifications-page__link"
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View credential <span aria-hidden="true">→</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="certifications-page__empty">
          No certifications listed yet — check back later.
        </p>
      )}
    </div>
  );
}

export default Certifications;
