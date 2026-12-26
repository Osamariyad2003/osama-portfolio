import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import {
  decodeSpaRedirect,
  encodeSpaRedirect,
  getYouTubeEmbedUrl,
  isSafeHttpUrl,
  resolveAssetUrl,
} from "../utils/url.js";

describe("URL & Asset Helpers (UT-01, UT-02, NEG-03)", () => {
  it("UT-01: resolveAssetUrl prefixes relative and root-relative paths with BASE_URL safely", () => {
    expect(resolveAssetUrl("/screenshots/medjust/a.jpg", "/osama-portfolio/")).toBe(
      "/osama-portfolio/screenshots/medjust/a.jpg"
    );
    expect(resolveAssetUrl("screenshots/medjust/a.jpg", "/osama-portfolio")).toBe(
      "/osama-portfolio/screenshots/medjust/a.jpg"
    );
    expect(
      resolveAssetUrl("https://raw.githubusercontent.com/user/repo/a.png", "/osama-portfolio/")
    ).toBe("https://raw.githubusercontent.com/user/repo/a.png");
    expect(resolveAssetUrl("//cdn.example.com/a.png", "/osama-portfolio/")).toBe(
      "//cdn.example.com/a.png"
    );
    expect(resolveAssetUrl("data:image/png;base64,AAAA", "/osama-portfolio/")).toBe(
      "data:image/png;base64,AAAA"
    );
    expect(resolveAssetUrl("", "/osama-portfolio/")).toBe("");
    expect(resolveAssetUrl(undefined, "/osama-portfolio/")).toBe("");
    expect(resolveAssetUrl(null, "/osama-portfolio/")).toBe("");
  });

  it("UT-02 & NEG-03: getYouTubeEmbedUrl parses valid YouTube formats and rejects spoofed or invalid inputs", () => {
    const expected = "https://www.youtube-nocookie.com/embed/C1yJe_QViqE";

    expect(getYouTubeEmbedUrl("https://youtu.be/C1yJe_QViqE")).toBe(expected);
    expect(getYouTubeEmbedUrl("https://youtu.be/C1yJe_QViqE?t=42")).toBe(expected);
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=C1yJe_QViqE")).toBe(expected);
    expect(
      getYouTubeEmbedUrl("https://www.youtube.com/watch?feature=shared&v=C1yJe_QViqE")
    ).toBe(expected);
    expect(getYouTubeEmbedUrl("https://m.youtube.com/shorts/C1yJe_QViqE")).toBe(expected);
    expect(getYouTubeEmbedUrl("https://www.youtube.com/live/C1yJe_QViqE")).toBe(expected);
    expect(getYouTubeEmbedUrl("https://www.youtube.com/embed/C1yJe_QViqE")).toBe(expected);

    // Adversarial rejections
    expect(getYouTubeEmbedUrl("https://notyoutube.com/watch?v=C1yJe_QViqE")).toBeNull();
    expect(getYouTubeEmbedUrl("https://evil-youtu.be/C1yJe_QViqE")).toBeNull();
    expect(getYouTubeEmbedUrl("https://youtu.be/TOO_LONG_ID_123456")).toBeNull();
    expect(getYouTubeEmbedUrl("https://youtu.be/short")).toBeNull();
    expect(getYouTubeEmbedUrl("javascript:alert(1)//youtu.be/C1yJe_QViqE")).toBeNull();
    expect(getYouTubeEmbedUrl(null)).toBeNull();
  });

  it("NEG-03: isSafeHttpUrl allows only http/https protocols", () => {
    expect(isSafeHttpUrl("https://github.com/Osamariyad2003")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:4173")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("mailto:test@example.com")).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
  });
});

describe("GitHub Pages SPA 404 <-> index.html Codec (UT-03, NEG-01, EDGE-03)", () => {
  function runInlineIndexDecoder(fullUrl) {
    const indexHtml = fs.readFileSync(path.resolve("index.html"), "utf8");
    const scriptMatch = indexHtml.match(
      /<script type="text\/javascript">([\s\S]*?)<\/script>/
    );
    expect(scriptMatch).not.toBeNull();

    const parsed = new URL(fullUrl);
    let replacedUrl = null;
    const sandbox = {
      window: {
        location: {
          pathname: parsed.pathname,
          search: parsed.search,
          hash: parsed.hash,
        },
        history: {
          replaceState: (_state, _title, url) => {
            replacedUrl = url;
          },
        },
      },
    };
    vm.runInNewContext(scriptMatch[1], sandbox);
    return replacedUrl;
  }

  it("UT-03: roundtrips deep links with query parameters and hash fragments", () => {
    const original =
      "https://osamariyad2003.github.io/osama-portfolio/projects/mizan?tab=arch&hl=ar#features";
    const encoded = encodeSpaRedirect(original, 1);
    expect(decodeSpaRedirect(encoded)).toBe(
      "/osama-portfolio/projects/mizan?tab=arch&hl=ar#features"
    );
    expect(runInlineIndexDecoder(encoded)).toBe(
      "/osama-portfolio/projects/mizan?tab=arch&hl=ar#features"
    );
  });

  it("EDGE-03: roundtrips literal ~and~ in query params and & inside pathnames without corruption", () => {
    const original =
      "https://osamariyad2003.github.io/osama-portfolio/projects/r&d?q=this~and~that&page=2";
    const encoded = encodeSpaRedirect(original, 1);
    expect(decodeSpaRedirect(encoded)).toBe(
      "/osama-portfolio/projects/r&d?q=this~and~that&page=2"
    );
    expect(runInlineIndexDecoder(encoded)).toBe(
      "/osama-portfolio/projects/r&d?q=this~and~that&page=2"
    );
  });

  it("NEG-01: prevents protocol-relative //evil.com SecurityError and missing-trailing-slash basename truncation", () => {
    // Missing trailing slash on /osama-portfolio must NOT chop 'o' into /osama-portfoli
    expect(
      runInlineIndexDecoder("https://osamariyad2003.github.io/osama-portfolio?//evil.com")
    ).toBe("/osama-portfolio/evil.com");

    // Root pathname '/' with ?//evil.com/phish must collapse leading slashes so replaceState stays same-origin
    const rootDecoded = runInlineIndexDecoder("http://localhost:4173/?//evil.com/phish");
    expect(rootDecoded).toBe("/evil.com/phish");
    expect(rootDecoded.startsWith("//")).toBe(false);
  });
});
