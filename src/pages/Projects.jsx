import PROJECTS from "../data/projects.json";
import ProjectCard from "../components/ProjectCard.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Projects.css";

function Projects() {
  useDocumentTitle("Projects");

  return (
    <div className="page projects-page">
      <h1 className="eyebrow">All Projects</h1>

      <div className="projects-page__grid">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

export default Projects;
