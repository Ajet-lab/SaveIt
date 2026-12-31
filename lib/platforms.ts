import type { Platform } from "./types";

const PLATFORM_HOSTNAMES: Record<Platform, readonly string[]> = {
  youtube: [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
  ],
  tiktok: [
    "tiktok.com",
    "www.tiktok.com",
    "m.tiktok.com",
    "vm.tiktok.com",
    "vt.tiktok.com",
  ],
  instagram: [
    "instagram.com",
    "www.instagram.com",
    "m.instagram.com",
    "instagr.am",
  ],
  snapchat: [
    "snapchat.com",
    "www.snapchat.com",
    "t.snapchat.com",
    "story.snapchat.com",
    "spotlight.snapchat.com",
  ],
};

export const PLATFORM_META: Record<
  Platform,
  {
    name: string;
    shortName: string;
    tagline: string;
    referer?: string;
    accentBg: string;
    accentText: string;
  }
> = {
  youtube: {
    name: "YouTube",
    shortName: "YouTube",
    tagline: "Videos, Shorts, Music, and public playlists up to 4K.",
    accentBg: "bg-[#fde8e6]",
    accentText: "text-[#b42318]",
  },
  tiktok: {
    name: "TikTok",
    shortName: "TikTok",
    tagline: "Clean MP4 clips and audio straight from share or vm links.",
    referer: "https://www.tiktok.com/",
    accentBg: "bg-[#eef2f8]",
    accentText: "text-[#0b1221]",
  },
  instagram: {
    name: "Instagram",
    shortName: "Instagram",
    tagline: "Reels, video posts, and public stories when cookies are set.",
    referer: "https://www.instagram.com/",
    accentBg: "bg-[#dbeafe]",
    accentText: "text-[#1d4ed8]",
  },
  snapchat: {
    name: "Snapchat",
    shortName: "Snapchat",
    tagline: "Best-effort extraction for public Spotlight links.",
    referer: "https://www.snapchat.com/",
    accentBg: "bg-[#fef3c7]",
    accentText: "text-[#b45309]",
  },
};

export interface ParsedPlatformUrl {
  platform: Platform;
  normalizedUrl: string;
  isPlaylist: boolean;
  hostname: string;
}

/**
 * Lightweight client-side detection while the user types or pastes.
 * Never throws; returns null when the string is not yet a supported link.
 */
export function detectPlatformFromInput(raw: string): Platform | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    for (const [platform, hosts] of Object.entries(PLATFORM_HOSTNAMES) as [
      Platform,
      readonly string[]
    ][]) {
      if (hosts.includes(host)) return platform;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Strict server-side URL validation and allowlist check.
 * Rejects non-HTTP(S) schemes, embedded credentials, and arbitrary hostnames
 * to prevent SSRF or unexpected yt-dlp extractor invocations.
 */
export function parseAndValidateUrl(raw: string): ParsedPlatformUrl | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  // Disallow user:pass@host URLs
  if (parsed.username || parsed.password) {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  let matchedPlatform: Platform | null = null;

  for (const [platform, hosts] of Object.entries(PLATFORM_HOSTNAMES) as [
    Platform,
    readonly string[]
  ][]) {
    if (hosts.includes(host)) {
      matchedPlatform = platform;
      break;
    }
  }

  if (!matchedPlatform) {
    return null;
  }

  // Strip fragment identifier to keep canonical URLs clean
  parsed.hash = "";

  // Detect explicit playlist URLs only (a single YouTube video with &list=... stays single-video)
  const isPlaylist =
    matchedPlatform === "youtube" &&
    (parsed.pathname === "/playlist" ||
      (parsed.searchParams.has("list") &&
        !parsed.searchParams.has("v") &&
        !parsed.pathname.startsWith("/shorts/")));

  return {
    platform: matchedPlatform,
    normalizedUrl: parsed.toString(),
    isPlaylist,
    hostname: host,
  };
}

/**
 * Sanitizes a media title into a safe download filename stem (no path separators,
 * control chars, or quotes).
 */
export function sanitizeFilename(rawTitle: string | undefined, ext: string): string {
  const safeExt = ext.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "mp4";
  const base = (rawTitle || "saveit-media")
    // Strip control chars and filesystem-unsafe characters
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);

  return `${base || "saveit-media"}.${safeExt}`;
}

/**
 * Builds an RFC 5987 Content-Disposition attachment header with an ASCII fallback
 * so unicode titles download cleanly across all browsers.
 */
export function buildContentDisposition(rawTitle: string | undefined, ext: string): string {
  const fullName = sanitizeFilename(rawTitle, ext);
  const asciiFallback = fullName
    .normalize("NFKD")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/["\\]/g, "")
    .trim();
  const safeFallback =
    asciiFallback && asciiFallback !== `.${ext}` ? asciiFallback : `saveit-media.${ext}`;
  const encoded = encodeURIComponent(fullName).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${safeFallback}"; filename*=UTF-8''${encoded}`;
}
