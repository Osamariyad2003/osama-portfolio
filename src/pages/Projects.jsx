import { usePortfolioInteractive } from "../context/PortfolioInteractiveContext.js";
import PROJECTS from "../data/projects.json";
import ProjectCard from "../components/ProjectCard.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Projects.css";

function Projects() {
  useDocumentTitle("Projects");
  const { activeFilter, clearFilter } = usePortfolioInteractive();
  const isFiltering = Boolean(
    activeFilter &&
      Array.isArray(activeFilter.matchSlugs) &&
      activeFilter.matchSlugs.length > 0
  );

  return (
    <div className="page projects-page">
      <h1 className="eyebrow">All Projects</h1>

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

      <div className="projects-page__grid">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

export default Projects;
