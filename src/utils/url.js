const YOUTUBE_HOSTS = new Set([
  "youtu.be",
  "www.youtu.be",
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function resolveAssetUrl(src, baseUrl = import.meta.env.BASE_URL) {
  if (!src || typeof src !== "string") return "";
  if (/^(?:https?:\/\/|\/\/|data:|blob:)/i.test(src)) return src;
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${src.replace(/^\/+/, "")}`;
}

export function getYouTubeEmbedUrl(url) {
  if (!isSafeHttpUrl(url)) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (!YOUTUBE_HOSTS.has(host)) return null;

    let videoId = null;
    if (host === "youtu.be" || host === "www.youtu.be") {
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments.length === 1) {
        videoId = segments[0];
      }
    } else if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v");
    } else {
      const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/);
      if (match) {
        videoId = match[1];
      }
    }

    return videoId && /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

function escapeSpaToken(value) {
  return value.replace(/~/g, "~0").replace(/&/g, "~1");
}

function unescapeSpaToken(value) {
  return value.replace(/~1/g, "&").replace(/~and~/g, "&").replace(/~0/g, "~");
}

export function encodeSpaRedirect(locationLike, pathSegmentsToKeep = 1) {
  const l = typeof locationLike === "string" ? new URL(locationLike) : locationLike;
  const baseSegments = l.pathname.split("/").slice(0, 1 + pathSegmentsToKeep).join("/");
  const subPath = l.pathname
    .slice(1)
    .split("/")
    .slice(pathSegmentsToKeep)
    .join("/");

  const encodedPath = escapeSpaToken(subPath);
  const encodedQuery = l.search ? `&${escapeSpaToken(l.search.slice(1))}` : "";

  return (
    `${l.protocol}//${l.hostname}${l.port ? `:${l.port}` : ""}` +
    `${baseSegments}/?/${encodedPath}${encodedQuery}${l.hash || ""}`
  );
}

export function decodeSpaRedirect(locationLike) {
  const l = typeof locationLike === "string" ? new URL(locationLike) : locationLike;
  if (!l.search || l.search.slice(0, 2) !== "?/") {
    return null;
  }

  const payload = l.search.slice(2);
  const ampIndex = payload.indexOf("&");
  const rawPath = ampIndex === -1 ? payload : payload.slice(0, ampIndex);
  const rawQuery = ampIndex === -1 ? "" : payload.slice(ampIndex + 1);

  const cleanPath = unescapeSpaToken(rawPath).replace(/^\/+/, "");
  const cleanQuery = rawQuery ? `?${unescapeSpaToken(rawQuery)}` : "";
  const base = l.pathname.endsWith("/") ? l.pathname.slice(0, -1) : l.pathname;

  const restoredPath = cleanPath ? `${base}/${cleanPath}` : `${base || ""}/`;
  return `${restoredPath}${cleanQuery}${l.hash || ""}`;
}
