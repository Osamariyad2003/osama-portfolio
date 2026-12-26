import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import PROJECTS from "../data/projects.json";
import SKILLS from "../data/skills.js";
import SITE from "../data/site.js";
import { EDUCATION, EXPERIENCE } from "../data/experience.js";
import { isSafeHttpUrl } from "../utils/url.js";

describe("Static Data & Asset Hygiene (REG-01..REG-04, ACC-02)", () => {
  it("validates every project in projects.json has unique slug, required fields, and valid URLs", () => {
    expect(PROJECTS.length).toBeGreaterThan(0);
    const slugs = new Set();

    for (const project of PROJECTS) {
      expect(project.slug).toMatch(/^[a-z0-9-]+$/);
      expect(slugs.has(project.slug)).toBe(false);
      slugs.add(project.slug);

      for (const field of [
        "name",
        "tagline",
        "overview",
        "problem",
        "architecture",
        "challenges",
        "learned",
      ]) {
        expect(typeof project[field]).toBe("string");
        expect(project[field].trim().length).toBeGreaterThan(0);
      }

      expect(Array.isArray(project.features)).toBe(true);
      expect(project.features.length).toBeGreaterThan(0);
      expect(Array.isArray(project.stack)).toBe(true);
      expect(project.stack.length).toBeGreaterThan(0);
      expect(Array.isArray(project.screenshots)).toBe(true);

      if (project.github !== null && project.github !== undefined) {
        expect(isSafeHttpUrl(project.github)).toBe(true);
      }
      if (project.demo !== null && project.demo !== undefined) {
        expect(isSafeHttpUrl(project.demo)).toBe(true);
      }
      if (project.video !== null && project.video !== undefined) {
        expect(isSafeHttpUrl(project.video)).toBe(true);
      }

      for (const shot of project.screenshots) {
        if (!/^https?:\/\//.test(shot)) {
          const localPath = path.resolve("public", shot.replace(/^\/+/, ""));
          expect(fs.existsSync(localPath)).toBe(true);
        }
      }
    }
  });

  it("REG-03: keeps previously mismatched project stack versions aligned with upstream manifests", () => {
    const waseet = PROJECTS.find((p) => p.slug === "waseet");
    expect(waseet.stack).toContain("Next.js 15");
    expect(waseet.stack).not.toContain("Next.js 14");

    const primeCinema = PROJECTS.find((p) => p.slug === "prime-cinema");
    expect(primeCinema.stack).toContain("React 19");
    expect(primeCinema.stack).not.toContain("React 18");

    const medjust = PROJECTS.find((p) => p.slug === "medjust");
    expect(medjust.demo).toBeNull();
  });

  it("REG-04: ensures public/ contains resume.pdf and zero orphaned/duplicate files", () => {
    expect(fs.existsSync(path.resolve("public/resume.pdf"))).toBe(true);
    expect(fs.existsSync(path.resolve("public/favicon.svg"))).toBe(true);
    expect(fs.existsSync(path.resolve("public/404.html"))).toBe(true);
    expect(fs.existsSync(path.resolve("public/upload/Osama_RiyadCV.pdf"))).toBe(false);
    expect(fs.existsSync(path.resolve("public/screenshots/mizan"))).toBe(false);
    expect(fs.existsSync(path.resolve("public/icons.svg"))).toBe(false);
  });

  it("validates SITE, SKILLS, EXPERIENCE, and EDUCATION integrity", () => {
    expect(SITE.email).toContain("@");
    expect(isSafeHttpUrl(SITE.github)).toBe(true);
    expect(isSafeHttpUrl(SITE.linkedin)).toBe(true);

    const allSkills = SKILLS.flatMap((g) => g.items);
    expect(allSkills).toEqual(
      expect.arrayContaining(["Python", "TypeScript", "Dart", "React", "Next.js", "Flutter"])
    );
    expect(EXPERIENCE.length).toBeGreaterThan(0);
    expect(EDUCATION.length).toBeGreaterThan(0);
  });
});
