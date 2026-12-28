import { Link } from "react-router-dom";
import { usePortfolioInteractive } from "../../context/PortfolioInteractiveContext.js";
import PROJECTS from "../../data/projects.json";
import ProjectCard from "../ProjectCard.jsx";
import "./FeaturedProjects.css";

function FeaturedProjects() {
  const { activeFilter, clearFilter } = usePortfolioInteractive();
  const isFiltering = Boolean(
    activeFilter &&
      Array.isArray(activeFilter.matchSlugs) &&
      activeFilter.matchSlugs.length > 0
  );

  // When an Ask ⌘K filter is active, surface all matching projects first, followed by featured
  const visibleProjects = isFiltering
    ? [
        ...PROJECTS.filter((p) => activeFilter.matchSlugs.includes(p.slug)),
        ...PROJECTS.filter(
          (p) => p.featured && !activeFilter.matchSlugs.includes(p.slug)
        ),
      ]
    : PROJECTS.filter((project) => project.featured);

  return (
    <section id="work" className="section featured-projects">
      <h2 className="eyebrow">Featured Projects</h2>

      {isFiltering && (
        <div id="askbar" className="filter-banner mono" role="status">
          <span>SHOWING: {activeFilter.filterLabel}</span>
          <button
            type="button"
            className="filter-banner__clear mono"
            onClick={clearFilter}
          >
            SHOW ALL
          </button>
        </div>
      )}

      <div className="featured-projects__grid">
        {visibleProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      <Link className="featured-projects__more" to="/projects">
        View all projects <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

export default FeaturedProjects;
