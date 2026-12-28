import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Resets scroll position immediately on every route change so navigating
// to a project or subpage lands right at the top without smooth-scroll lag.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    const rafId = window.requestAnimationFrame(() => {
      html.style.scrollBehavior = prevBehavior;
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
