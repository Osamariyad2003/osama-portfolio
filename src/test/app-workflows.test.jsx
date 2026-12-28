import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import ProjectCard from "../components/ProjectCard.jsx";

function renderApp(initialEntries = ["/"], initialIndex) {
  return render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
      <App />
    </MemoryRouter>
  );
}

describe("Application Workflows, Interactive Actions, Lightbox, Accessibility & Resilience", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("ACC-01 & IT-03: renders Home with Rail, updates document.title across routes, and triggers scrollTo(0, 0)", async () => {
    const user = userEvent.setup();
    window.scrollTo.mockClear();

    renderApp(["/"]);
    expect(document.title).toBe("Osama Riyad — Software Engineer");
    expect(
      screen.getByRole("heading", { level: 1, name: /Hi, I'm Osama Riyad/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /02\s*Projects/i }));
    expect(document.title).toBe("Projects — Osama Riyad");
    expect(
      screen.getByRole("heading", { level: 1, name: /All Projects/i })
    ).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    await user.click(screen.getByRole("link", { name: /04\s*Resume/i }));
    expect(document.title).toBe("Resume — Osama Riyad");
    const downloadLink = screen.getByRole("link", { name: /Download PDF/i });
    expect(downloadLink).toHaveAttribute("download");
  });

  it("MOB-01: marks project detail routes with layout--project-detail so mobile renders the project before the Rail sidebar", () => {
    const { container, unmount } = renderApp(["/projects/mizan"]);
    expect(container.querySelector(".layout--project-detail")).toBeInTheDocument();
    expect(container.querySelector(".rail--project-detail")).toBeInTheDocument();
    unmount();

    const homeRender = renderApp(["/"]);
    expect(
      homeRender.container.querySelector(".layout--project-detail")
    ).not.toBeInTheDocument();
    expect(
      homeRender.container.querySelector(".rail--subpage")
    ).not.toBeInTheDocument();
  });

  it("ACT-01: opens Ask ⌘K palette from Rail or shortcut, highlights matching project cards, and clears filter", async () => {
    const user = userEvent.setup();
    renderApp(["/"]);

    await user.click(screen.getByRole("button", { name: /Ask command palette/i }));
    expect(
      screen.getByRole("dialog", { name: /Ask Osama's portfolio assistant/i })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /Show me the Odoo & enterprise platforms/i,
      })
    );

    expect(
      screen.getByText(/SHOWING: ODOO ERP & ENTERPRISE/i)
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: /Ask Osama's portfolio assistant/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /SHOW ALL/i }));
    expect(
      screen.queryByText(/SHOWING: ODOO ERP & ENTERPRISE/i)
    ).not.toBeInTheDocument();
  });

  it("IT-02 & E2E-04: opens lightbox, navigates circularly via keyboard/buttons, traps Tab focus, locks body scroll, and closes on Escape", async () => {
    const user = userEvent.setup();
    renderApp(["/projects/spatial-3d-file-explorer"]);

    const firstShotBtn = screen.getByRole("button", {
      name: /View Spatial 3D File Explorer screenshot 1 full size/i,
    });
    await user.click(firstShotBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: "Close" });
    const nextBtn = screen.getByRole("button", { name: "Next screenshot" });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(nextBtn);

    fireEvent.keyDown(window, { key: "Tab", shiftKey: false });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("IT-01: resets stale out-of-bounds lightboxIndex when :slug route changes", async () => {
    const user = userEvent.setup();
    renderApp(["/projects/waseet"]);

    await user.click(
      screen.getByRole("button", {
        name: /View Waseet — وسيط screenshot 25 full size/i,
      })
    );
    expect(screen.getByText("25 / 29")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /02\s*Projects/i }));
    await user.click(
      screen.getByRole("link", { name: "Spatial 3D File Explorer" })
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("IT-04 & NEG-05: handles unknown :slug redirect and unknown top-level 404 route safely", () => {
    const { unmount } = renderApp(["/projects/non-existent-project-slug"]);
    expect(
      screen.getByRole("heading", { level: 1, name: /All Projects/i })
    ).toBeInTheDocument();
    unmount();

    renderApp(["/unknown-top-level-route"]);
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /Page not found\./i })
    ).toBeInTheDocument();
  });

  it("NEG-02 & NEG-03: ProjectCard survives missing stack array and strips unsafe javascript: links", () => {
    render(
      <MemoryRouter>
        <ProjectCard
          project={{
            slug: "unsafe-test",
            name: "Unsafe Test",
            tagline: "Testing malformed fields",
            github: "javascript:alert(1)",
            demo: "javascript:alert(2)",
            stack: undefined,
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Unsafe Test" })).toHaveAttribute(
      "href",
      "/projects/unsafe-test"
    );
    expect(screen.queryByLabelText(/source on GitHub/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/live link/i)).not.toBeInTheDocument();
  });

  it("API-04 & NEG-04: gracefully handles failed external images on Home GitHub chart and ProjectDetail screenshots", () => {
    const { unmount } = renderApp(["/"]);
    const chartImg = screen.getByAltText(/GitHub contribution graph/i);
    fireEvent.error(chartImg);
    expect(
      screen.queryByAltText(/GitHub contribution graph/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Contribution graph unavailable/i)
    ).toBeInTheDocument();
    unmount();

    renderApp(["/projects/spatial-3d-file-explorer"]);
    const firstShot = screen.getByAltText(
      "Spatial 3D File Explorer screenshot 1"
    );
    fireEvent.error(firstShot);
    expect(screen.getByText("Screenshot 1 unavailable")).toBeInTheDocument();
  });

  it("NEG-02: ErrorBoundary catches render crashes and resets cleanly", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    function CrashComponent() {
      throw new Error("Simulated render failure");
    }

    const { rerender } = render(
      <MemoryRouter>
        <ErrorBoundary key="/broken">
          <CrashComponent />
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Something went wrong loading this view\./i,
      })
    ).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <ErrorBoundary key="/recovered">
          <p>Recovered view</p>
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(screen.getByText("Recovered view")).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
