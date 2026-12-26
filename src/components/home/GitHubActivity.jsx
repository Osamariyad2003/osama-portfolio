import { useState } from "react";
import "./GitHubActivity.css";

const GITHUB_USER = "Osamariyad2003";

function GitHubActivity() {
  const [chartFailed, setChartFailed] = useState(false);

  return (
    <section className="section github-activity">
      <h2 className="eyebrow">GitHub Activity</h2>

      <div className="github-activity__card">
        {chartFailed ? (
          <p className="mono github-activity__fallback">
            Contribution graph unavailable — view live activity on GitHub below.
          </p>
        ) : (
          <div className="github-activity__chart-scroll">
            <img
              className="github-activity__chart"
              src={`https://ghchart.rshah.org/2b4cf0/${GITHUB_USER}`}
              alt={`${GITHUB_USER}'s GitHub contribution graph`}
              loading="lazy"
              onError={() => setChartFailed(true)}
            />
          </div>
        )}
        <a
          className="mono github-activity__link"
          href={`https://github.com/${GITHUB_USER}`}
          target="_blank"
          rel="noreferrer"
        >
          @{GITHUB_USER} on GitHub <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

export default GitHubActivity;
