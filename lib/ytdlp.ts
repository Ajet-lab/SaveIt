import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PLATFORM_META, type ParsedPlatformUrl } from "./platforms";
import type {
  ApiErrorCode,
  ExtractResponse,
  NormalizedFormat,
  Platform,
} from "./types";

const DEFAULT_EXTRACT_TIMEOUT_MS = 30_000;
const MAX_JSON_BUFFER = 15 * 1024 * 1024; // 15 MB safety ceiling for yt-dlp -J

export const MAX_DOWNLOAD_BYTES =
  Math.max(10, Number(process.env.MAX_DOWNLOAD_MB) || 500) * 1024 * 1024;

export const DOWNLOAD_TIMEOUT_MS = Math.max(
  15_000,
  Number(process.env.DOWNLOAD_TIMEOUT_MS) || 120_000
);

export const EXTRACT_TIMEOUT_MS = Math.max(
  5_000,
  Number(process.env.EXTRACT_TIMEOUT_MS) || DEFAULT_EXTRACT_TIMEOUT_MS
);

/**
 * Resolve yt-dlp binary path from env or PATH.
 */
export function getYtDlpBinary(): string {
  const configured = process.env.YTDLP_PATH?.trim();
  return configured || "yt-dlp";
}

/**
 * Resolve optional Netscape-format cookies file for Instagram/TikTok sessions.
 */
export function getCookiesArgs(): string[] {
  const raw = process.env.COOKIES_FILE?.trim();
  if (!raw) return [];

  const resolved = path.resolve(raw);
  try {
    const stat = fs.statSync(resolved);
    if (stat.isFile()) {
      return ["--cookies", resolved];
    }
  } catch {
    // Silently skip if file is not mounted/present rather than crashing extraction
  }
  return [];
}

/**
 * Build platform-specific safe flags (e.g. Referer for Instagram/TikTok).
 */
export function getPlatformArgs(platform: Platform): string[] {
  const meta = PLATFORM_META[platform];
  const args: string[] = [];
  if (meta.referer) {
    args.push("--referer", meta.referer);
  }
  return args;
}

export class YtDlpError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;

  constructor(code: ApiErrorCode, message: string, status: number) {
    super(message);
    this.name = "YtDlpError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Translates raw yt-dlp stderr/errors into clean, human-readable API errors.
 */
export function mapYtDlpError(err: unknown, platform: Platform): YtDlpError {
  const e = err as NodeJS.ErrnoException & {
    stderr?: string;
    killed?: boolean;
    signal?: string;
  };

  if (e?.code === "ENOENT") {
    return new YtDlpError(
      "YTDLP_NOT_FOUND",
      "yt-dlp isn't installed on this server yet. Check the README for setup instructions.",
      503
    );
  }

  if (e?.killed || e?.signal === "SIGTERM" || e?.code === "ETIMEDOUT") {
    return new YtDlpError(
      "TIMEOUT",
      "The platform took too long to respond. Try again in a moment.",
      504
    );
  }

  const stderr = (e?.stderr || e?.message || "").toLowerCase();

  if (
    stderr.includes("ffmpeg") &&
    (stderr.includes("not installed") ||
      stderr.includes("not found") ||
      stderr.includes("aborting"))
  ) {
    return new YtDlpError(
      "FFMPEG_REQUIRED",
      "This quality or MP3 format needs ffmpeg installed on the server. Pick a lower MP4 or install ffmpeg.",
      503
    );
  }

  if (
    stderr.includes("private video") ||
    stderr.includes("sign in") ||
    stderr.includes("login required") ||
    stderr.includes("cookies") ||
    stderr.includes("age-restricted") ||
    stderr.includes("confirm your age") ||
    stderr.includes("members-only") ||
    stderr.includes("requested format is not available") && platform === "instagram"
  ) {
    if (platform === "snapchat") {
      return new YtDlpError(
        "SNAPCHAT_UNSUPPORTED",
        "Snapchat links aren't reliably supported yet. Try a public Spotlight link or update yt-dlp.",
        422
      );
    }
    return new YtDlpError(
      "PRIVATE_VIDEO",
      platform === "instagram" || platform === "tiktok"
        ? "This post needs a signed-in session or is private. Make sure it's public, or set COOKIES_FILE in your env."
        : "This video is private, age-restricted, or requires signing in.",
      403
    );
  }

  if (
    stderr.includes("video unavailable") ||
    stderr.includes("has been removed") ||
    stderr.includes("not available in your country") ||
    stderr.includes("404") ||
    stderr.includes("does not exist") ||
    stderr.includes("unable to extract") && platform !== "snapchat"
  ) {
    return new YtDlpError(
      "VIDEO_UNAVAILABLE",
      "We couldn't find a playable video at that link. It may have been removed or region-locked.",
      404
    );
  }

  if (platform === "snapchat") {
    return new YtDlpError(
      "SNAPCHAT_UNSUPPORTED",
      "Snapchat links aren't reliably supported yet. Public Spotlight clips work best; try updating yt-dlp.",
      422
    );
  }

  return new YtDlpError(
    "EXTRACTION_FAILED",
    "Extraction failed for this link. Make sure the post is public and yt-dlp is up to date.",
    502
  );
}

// --- Raw yt-dlp JSON shapes (partial) ---

interface RawYtDlpFormat {
  format_id?: string;
  ext?: string;
  height?: number | null;
  width?: number | null;
  fps?: number | null;
  abr?: number | null;
  tbr?: number | null;
  vcodec?: string | null;
  acodec?: string | null;
  filesize?: number | null;
  filesize_approx?: number | null;
  format_note?: string | null;
  protocol?: string | null;
}

interface RawYtDlpInfo {
  id?: string;
  title?: string;
  thumbnail?: string | null;
  thumbnails?: Array<{ url?: string; width?: number; height?: number }>;
  duration?: number | null;
  uploader?: string | null;
  channel?: string | null;
  webpage_url?: string;
  _type?: string;
  entries?: RawYtDlpInfo[];
  formats?: RawYtDlpFormat[];
}

function pickBestThumbnail(info: RawYtDlpInfo): string | null {
  if (info.thumbnail && /^https?:\/\//i.test(info.thumbnail)) {
    return info.thumbnail;
  }
  const list = (info.thumbnails || []).filter(
    (t) => t.url && /^https?:\/\//i.test(t.url)
  );
  if (list.length === 0) return null;
  list.sort((a, b) => (b.width || 0) - (a.width || 0));
  return list[0]?.url || null;
}

function isPresentCodec(codec: string | null | undefined): boolean {
  return Boolean(codec && codec !== "none");
}

function formatSize(f: RawYtDlpFormat | undefined): number | null {
  if (!f) return null;
  if (typeof f.filesize === "number" && f.filesize > 0) return f.filesize;
  if (typeof f.filesize_approx === "number" && f.filesize_approx > 0) {
    return f.filesize_approx;
  }
  return null;
}

function resolutionLabel(height: number): string {
  if (height >= 2160) return "2160p (4K)";
  if (height >= 1440) return "1440p (2K)";
  if (height >= 1080) return "1080p HD";
  if (height >= 720) return "720p HD";
  if (height >= 480) return "480p";
  if (height >= 360) return "360p";
  if (height >= 240) return "240p";
  return `${height}p`;
}

/**
 * Normalizes yt-dlp -J metadata into clean video (MP4 144p–4K) and audio (MP3/M4A)
 * format choices while mapping each choice back to a safe yt-dlp selector.
 */
function normalizeFormats(
  rawFormats: RawYtDlpFormat[],
  durationSeconds: number | null,
  platform: Platform
): NormalizedFormat[] {
  const usable = rawFormats.filter(
    (f) => f.format_id && f.ext && f.ext !== "mhtml" && f.format_note !== "storyboard"
  );

  // Pick the best available audio stream (preferring m4a) for size estimates
  const audioOnly = usable
    .filter((f) => isPresentCodec(f.acodec) && !isPresentCodec(f.vcodec))
    .sort((a, b) => {
      const aM4a = a.ext === "m4a" ? 1 : 0;
      const bM4a = b.ext === "m4a" ? 1 : 0;
      if (bM4a !== aM4a) return bM4a - aM4a;
      return (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0);
    });

  const bestAudio = audioOnly[0];
  const bestAudioSize = formatSize(bestAudio);

  // Collect progressive (video+audio already muxed) MP4 formats by height
  const progressiveByHeight = new Map<number, RawYtDlpFormat>();
  const videoOnlyByHeight = new Map<number, RawYtDlpFormat>();

  for (const f of usable) {
    if (!isPresentCodec(f.vcodec)) continue;
    const h = typeof f.height === "number" && f.height > 0 ? f.height : 0;
    if (h === 0) continue;

    if (isPresentCodec(f.acodec)) {
      const prev = progressiveByHeight.get(h);
      const preferCurrent =
        !prev ||
        (f.ext === "mp4" && prev.ext !== "mp4") ||
        (f.ext === prev.ext && (f.tbr || 0) > (prev.tbr || 0));
      if (preferCurrent) {
        progressiveByHeight.set(h, f);
      }
    } else {
      const prev = videoOnlyByHeight.get(h);
      const preferCurrent =
        !prev ||
        (f.ext === "mp4" && prev.ext !== "mp4") ||
        (f.ext === prev.ext && (f.tbr || 0) > (prev.tbr || 0));
      if (preferCurrent) {
        videoOnlyByHeight.set(h, f);
      }
    }
  }

  const allHeights = Array.from(
    new Set([...progressiveByHeight.keys(), ...videoOnlyByHeight.keys()])
  )
    // Bucket near-standard heights (e.g. TikTok vertical 1920x1080 or 1024x576) cleanly
    .sort((a, b) => b - a);

  const normalized: NormalizedFormat[] = [];

  // For short-form platforms (TikTok/Instagram/Snapchat), always keep direct "Original MP4"
  // when progressive formats exist so downloads are instant and watermark-free.
  if (platform !== "youtube") {
    const bestProgressive = Array.from(progressiveByHeight.values()).sort(
      (a, b) => (b.height || 0) - (a.height || 0)
    )[0];

    if (bestProgressive?.format_id) {
      const h = bestProgressive.height || 0;
      normalized.push({
        id: bestProgressive.format_id,
        ext: "mp4",
        quality: h > 0 ? resolutionLabel(h) : "Original",
        filesize: formatSize(bestProgressive),
        acodec: bestProgressive.acodec || "aac",
        vcodec: bestProgressive.vcodec || "h264",
        kind: "video",
        label: h > 0 ? `MP4 · ${resolutionLabel(h)} (Original)` : "MP4 · Original quality",
        height: h || null,
        abr: bestProgressive.abr || null,
        fps: bestProgressive.fps || null,
        requiresMerge: false,
        requiresFfmpeg: false,
      });
    }
  }

  // Standard resolution ladder matching 144p -> 4K
  const ladder = [2160, 1440, 1080, 720, 480, 360, 240, 144];
  const usedHeights = new Set<number>();

  if (normalized.length > 0 && normalized[0].height) {
    usedHeights.add(normalized[0].height);
  }

  for (const target of ladder) {
    // Match an exact height or nearest height slightly within the tier
    const matchedHeight = allHeights.find(
      (h) => !usedHeights.has(h) && Math.abs(h - target) <= (target >= 1080 ? 120 : 40)
    );
    if (!matchedHeight) continue;

    usedHeights.add(matchedHeight);
    const prog = progressiveByHeight.get(matchedHeight);
    const vOnly = videoOnlyByHeight.get(matchedHeight);

    // Prefer progressive MP4 when exact match exists to skip unnecessary merging
    if (prog && prog.ext === "mp4" && prog.format_id) {
      normalized.push({
        id: prog.format_id,
        ext: "mp4",
        quality: resolutionLabel(matchedHeight),
        filesize: formatSize(prog),
        acodec: prog.acodec || "aac",
        vcodec: prog.vcodec || "h264",
        kind: "video",
        label: `MP4 · ${resolutionLabel(matchedHeight)}`,
        height: matchedHeight,
        abr: prog.abr || null,
        fps: prog.fps || null,
        requiresMerge: false,
        requiresFfmpeg: false,
      });
      continue;
    }

    if (vOnly) {
      const vSize = formatSize(vOnly);
      const combined =
        vSize && bestAudioSize
          ? vSize + bestAudioSize
          : vSize ?? null;

      normalized.push({
        id: `best-mp4-${target}`,
        ext: "mp4",
        quality: resolutionLabel(matchedHeight),
        filesize: combined,
        acodec: bestAudio?.acodec || "aac",
        vcodec: vOnly.vcodec || "h264",
        kind: "video",
        label: `MP4 · ${resolutionLabel(matchedHeight)}`,
        height: matchedHeight,
        abr: bestAudio?.abr || null,
        fps: vOnly.fps || null,
        requiresMerge: true,
        requiresFfmpeg: true,
        isEstimatedSize: Boolean(combined),
      });
    } else if (prog?.format_id) {
      normalized.push({
        id: prog.format_id,
        ext: "mp4",
        quality: resolutionLabel(matchedHeight),
        filesize: formatSize(prog),
        acodec: prog.acodec || "aac",
        vcodec: prog.vcodec || null,
        kind: "video",
        label: `MP4 · ${resolutionLabel(matchedHeight)}`,
        height: matchedHeight,
        abr: prog.abr || null,
        fps: prog.fps || null,
        requiresMerge: prog.ext !== "mp4",
        requiresFfmpeg: prog.ext !== "mp4",
      });
    }
  }

  // Fallback: if no standard heights matched, expose the best single format
  if (normalized.length === 0) {
    normalized.push({
      id: "best",
      ext: "mp4",
      quality: "Best available",
      filesize: formatSize(usable[usable.length - 1]),
      acodec: usable[usable.length - 1]?.acodec || null,
      vcodec: usable[usable.length - 1]?.vcodec || null,
      kind: "video",
      label: "MP4 · Best available",
      height: null,
      abr: null,
      fps: null,
      requiresMerge: false,
      requiresFfmpeg: false,
    });
  }

  // Audio extraction presets: M4A (native stream, no re-encode needed when available) + MP3 bitrates
  const estimateAudioBytes = (kbps: number): number | null => {
    if (!durationSeconds || durationSeconds <= 0) return null;
    return Math.round((kbps * 1000 * durationSeconds) / 8);
  };

  if (bestAudio) {
    normalized.push({
      id: bestAudio.ext === "m4a" && bestAudio.format_id ? bestAudio.format_id : "m4a-best",
      ext: "m4a",
      quality: bestAudio.abr ? `${Math.round(bestAudio.abr)} kbps` : "Best M4A",
      filesize: bestAudioSize ?? estimateAudioBytes(128),
      acodec: bestAudio.acodec || "aac",
      vcodec: "none",
      kind: "audio",
      label: `M4A · ${bestAudio.abr ? `${Math.round(bestAudio.abr)} kbps` : "Best audio"}`,
      height: null,
      abr: bestAudio.abr ? Math.round(bestAudio.abr) : 128,
      fps: null,
      requiresMerge: false,
      requiresFfmpeg: bestAudio.ext !== "m4a",
      isEstimatedSize: !bestAudioSize,
    });
  } else {
    normalized.push({
      id: "m4a-best",
      ext: "m4a",
      quality: "Best M4A",
      filesize: estimateAudioBytes(128),
      acodec: "aac",
      vcodec: "none",
      kind: "audio",
      label: "M4A · Best audio",
      height: null,
      abr: 128,
      fps: null,
      requiresMerge: false,
      requiresFfmpeg: true,
      isEstimatedSize: true,
    });
  }

  for (const kbps of [320, 192, 128] as const) {
    normalized.push({
      id: `mp3-${kbps}`,
      ext: "mp3",
      quality: `${kbps} kbps`,
      filesize: estimateAudioBytes(kbps),
      acodec: "mp3",
      vcodec: "none",
      kind: "audio",
      label: `MP3 · ${kbps} kbps`,
      height: null,
      abr: kbps,
      fps: null,
      requiresMerge: false,
      requiresFfmpeg: true,
      isEstimatedSize: true,
    });
  }

  return normalized;
}

/**
 * Safely invokes `yt-dlp -J` via `execFile` with a strict allowlist of flags,
 * timeout, and `--` separator before the user URL. Never invokes a shell.
 */
export async function extractMediaInfo(
  parsed: ParsedPlatformUrl
): Promise<ExtractResponse> {
  const args: string[] = [
    "-J",
    "--no-warnings",
    "--no-call-home",
    "--skip-download",
    "--socket-timeout",
    "15",
    parsed.isPlaylist ? "--yes-playlist" : "--no-playlist",
    ...getPlatformArgs(parsed.platform),
    ...getCookiesArgs(),
    "--",
    parsed.normalizedUrl,
  ];

  let stdout = "";
  try {
    stdout = await new Promise<string>((resolve, reject) => {
      execFile(
        getYtDlpBinary(),
        args,
        {
          timeout: EXTRACT_TIMEOUT_MS,
          maxBuffer: MAX_JSON_BUFFER,
          windowsHide: true,
        },
        (error, out, errOut) => {
          if (error) {
            const enriched = Object.assign(error, { stderr: errOut });
            reject(enriched);
            return;
          }
          resolve(out);
        }
      );
    });
  } catch (err) {
    throw mapYtDlpError(err, parsed.platform);
  }

  let info: RawYtDlpInfo;
  try {
    info = JSON.parse(stdout) as RawYtDlpInfo;
  } catch {
    throw new YtDlpError(
      "EXTRACTION_FAILED",
      "Received unexpected metadata from yt-dlp. Try updating yt-dlp.",
      502
    );
  }

  // If the URL is a playlist, surface the first playable entry for format inspection
  const isPlaylist = info._type === "playlist" && Array.isArray(info.entries);
  const primary: RawYtDlpInfo =
    isPlaylist && info.entries && info.entries[0] ? info.entries[0] : info;

  const duration =
    typeof primary.duration === "number" && Number.isFinite(primary.duration)
      ? Math.round(primary.duration)
      : null;

  const formats = normalizeFormats(primary.formats || [], duration, parsed.platform);

  return {
    title: primary.title?.trim() || info.title?.trim() || "Untitled video",
    thumbnail: pickBestThumbnail(primary) || pickBestThumbnail(info),
    duration,
    platform: parsed.platform,
    uploader: primary.uploader || primary.channel || info.uploader || null,
    webpageUrl: primary.webpage_url || parsed.normalizedUrl,
    isPlaylist,
    formats,
  };
}

export interface DownloadCommandPlan {
  mode: "stream" | "tempfile";
  args: string[];
  outputExt: string;
}

/**
 * Resolves a validated format ID into a safe yt-dlp argument list.
 *
 * - Direct single-stream formats stream straight to stdout (`-o -`) with zero temp disk usage.
 * - High-res merged MP4 (`best-mp4-*`) and MP3 transcodes use a short-lived temp file so
 *   ffmpeg can seek properly to write valid MP4 `moov` atoms and ID3 headers; the route
 *   then streams that file via `fs.createReadStream` and deletes it immediately.
 */
export function buildDownloadPlan(
  parsed: ParsedPlatformUrl,
  formatId: string,
  tempFileTemplate?: string
): DownloadCommandPlan {
  const baseArgs = [
    "--no-warnings",
    "--no-call-home",
    "--no-playlist",
    "--socket-timeout",
    "20",
    "--max-filesize",
    `${Math.round(MAX_DOWNLOAD_BYTES / (1024 * 1024))}M`,
    ...getPlatformArgs(parsed.platform),
    ...getCookiesArgs(),
  ];

  // MP3 transcode preset
  const mp3Match = /^mp3-(320|192|128)$/.exec(formatId);
  if (mp3Match) {
    const bitrate = mp3Match[1];
    return {
      mode: "tempfile",
      outputExt: "mp3",
      args: [
        ...baseArgs,
        "-f",
        "bestaudio/best",
        "-x",
        "--audio-format",
        "mp3",
        "--audio-quality",
        `${bitrate}K`,
        "-o",
        tempFileTemplate || "%(id)s.%(ext)s",
        "--",
        parsed.normalizedUrl,
      ],
    };
  }

  // M4A audio preset
  if (formatId === "m4a-best" || formatId === "m4a-192" || formatId === "m4a-128") {
    return {
      mode: "tempfile",
      outputExt: "m4a",
      args: [
        ...baseArgs,
        "-f",
        "bestaudio[ext=m4a]/bestaudio/best",
        "-x",
        "--audio-format",
        "m4a",
        "-o",
        tempFileTemplate || "%(id)s.%(ext)s",
        "--",
        parsed.normalizedUrl,
      ],
    };
  }

  // Merged MP4 resolution ladder preset (e.g. best-mp4-1080)
  const mp4Match = /^best-mp4-(\d{3,4})$/.exec(formatId);
  if (mp4Match) {
    const height = Number(mp4Match[1]);
    const selector = `bestvideo[height<=${height}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=${height}]+bestaudio/best[height<=${height}]`;
    return {
      mode: "tempfile",
      outputExt: "mp4",
      args: [
        ...baseArgs,
        "-f",
        selector,
        "--merge-output-format",
        "mp4",
        "-o",
        tempFileTemplate || "%(id)s.%(ext)s",
        "--",
        parsed.normalizedUrl,
      ],
    };
  }

  // Raw single format ID (progressive MP4, direct TikTok/Instagram clip, native M4A)
  return {
    mode: "stream",
    outputExt: "mp4",
    args: [
      ...baseArgs,
      "-f",
      formatId,
      "-o",
      "-",
      "--",
      parsed.normalizedUrl,
    ],
  };
}
