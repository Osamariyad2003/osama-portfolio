import { useLocation } from "react-router-dom";

// A thin signal-blue bar that sweeps across the top on every route change.
export default function RouteProgress() {
  const { pathname } = useLocation();
  return <div key={pathname} className="route-progress" aria-hidden="true" />;
}
