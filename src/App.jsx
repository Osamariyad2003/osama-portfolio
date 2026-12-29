import { useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import { PortfolioInteractiveContext } from "./context/PortfolioInteractiveContext.js";
import useScrollReveal from "./hooks/useScrollReveal.js";
import useMicroInteractions from "./hooks/useMicroInteractions.js";
import RouteProgress from "./components/RouteProgress.jsx";
import Rail from "./components/Rail.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import SpaceCanvas from "./components/SpaceCanvas.jsx";
import LineFollower from "./components/LineFollower.jsx";
import ProjectPeek from "./components/overlays/ProjectPeek.jsx";
import AskPalette from "./components/overlays/AskPalette.jsx";
import Home from "./pages/Home.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import About from "./pages/About.jsx";
import Resume from "./pages/Resume.jsx";
import Contact from "./pages/Contact.jsx";
import Certifications from "./pages/Certifications.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  const location = useLocation();
  useScrollReveal(location.pathname);
  useMicroInteractions();

  const isHome = location.pathname === "/";
  const isProjectDetail = /^\/projects\/[^/]+\/?$/.test(location.pathname);

  const [hoverState, setHoverState] = useState({ path: null, slug: null });
  const [askOpen, setAskOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);

  const hoveredSlug =
    hoverState.path === location.pathname ? hoverState.slug : null;

  const setHoveredSlug = useCallback(
    (slug) => {
      setHoverState({ path: location.pathname, slug });
    },
    [location.pathname]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAskOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const openAsk = useCallback(() => setAskOpen(true), []);
  const closeAsk = useCallback(() => setAskOpen(false), []);
  const clearFilter = useCallback(() => setActiveFilter(null), []);

  const interactiveValue = useMemo(
    () => ({
      hoveredSlug,
      setHoveredSlug,
      activeFilter,
      clearFilter,
      openAsk,
    }),
    [activeFilter, clearFilter, hoveredSlug, openAsk, setHoveredSlug]
  );

  return (
    <PortfolioInteractiveContext.Provider value={interactiveValue}>
      <RouteProgress />
      <div className="grain" aria-hidden="true" />
      <SpaceCanvas />
      <LineFollower />

      <div
        className={`layout${
          isProjectDetail ? " layout--project-detail" : ""
        }${!isHome ? " layout--subpage" : ""}`}
      >
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <ScrollToTop />
        <Rail isHome={isHome} isProjectDetail={isProjectDetail} />
        <main id="main-content" className="content" tabIndex={-1}>
          <ErrorBoundary key={location.pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/certifications" element={<Certifications />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>

      <ProjectPeek hoveredSlug={hoveredSlug} />
      <AskPalette
        open={askOpen}
        onClose={closeAsk}
        onApplyFilter={(res) => setActiveFilter(res)}
      />
    </PortfolioInteractiveContext.Provider>
  );
}

export default App;
