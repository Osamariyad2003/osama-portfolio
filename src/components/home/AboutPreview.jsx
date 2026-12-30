import { Link } from "react-router-dom";
import "./AboutPreview.css";

function AboutPreview() {
  return (
    <section className="section about-preview">
      <h2 className="eyebrow">About</h2>

      <p className="about-preview__lede">
        I build production software and developer tooling, based in Amman, Jordan.
      </p>

      <p className="about-preview__body">
        CS/CE graduate from JUST, recently an Odoo intern at Leading Point Software — shipping
        production software and AI tools.
      </p>

      <Link className="about-preview__more" to="/about">
        More about me <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

export default AboutPreview;
