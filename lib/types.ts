import { z } from "zod";

export const SUPPORTED_PLATFORMS = [
  "youtube",
  "tiktok",
  "instagram",
  "snapchat",
] as const;

export type Platform = (typeof SUPPORTED_PLATFORMS)[number];

export type FormatKind = "video" | "audio";

/**
 * Normalized media format returned by POST /api/extract.
 * Core required fields: id, ext, quality, filesize, acodec.
 * Extra metadata helps the UI group video (MP4 144p–4K) and audio (MP3/M4A).
 */
export interface NormalizedFormat {
  id: string;
  ext: string;
  quality: string;
  filesize: number | null;
  acodec: string | null;
  vcodec: string | null;
  kind: FormatKind;
  label: string;
  height: number | null;
  abr: number | null;
  fps: number | null;
  requiresMerge: boolean;
  requiresFfmpeg: boolean;
  isEstimatedSize?: boolean;
}

export interface ExtractResponse {
  title: string;
  thumbnail: string | null;
  duration: number | null;
  platform: Platform;
  uploader: string | null;
  webpageUrl: string;
  isPlaylist: boolean;
  formats: NormalizedFormat[];
}

export type ApiErrorCode =
  | "INVALID_URL"
  | "UNSUPPORTED_URL"
  | "PRIVATE_VIDEO"
  | "VIDEO_UNAVAILABLE"
  | "SNAPCHAT_UNSUPPORTED"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "YTDLP_NOT_FOUND"
  | "FFMPEG_REQUIRED"
  | "FILE_TOO_LARGE"
  | "EXTRACTION_FAILED"
  | "DOWNLOAD_FAILED";

export interface ApiErrorResponse {
  error: string;
  code: ApiErrorCode;
  retryAfter?: number;
}

export interface HistoryItem {
  id: string;
  url: string;
  title: string;
  thumbnail: string | null;
  platform: Platform;
  duration: number | null;
  formatLabel: string;
  savedAt: number; // Unix ms timestamp
}

// --- Zod schemas shared across frontend and backend ---

export const extractRequestSchema = z.object({
  url: z
    .string({ required_error: "Paste a video link first." })
    .trim()
    .min(1, "Paste a video link first.")
    .max(2048, "That link looks too long."),
});

export type ExtractRequest = z.infer<typeof extractRequestSchema>;

export const formatIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(
    /^(best-mp4-\d{3,4}|mp3-(320|192|128)|m4a-(best|192|128)|[a-zA-Z0-9._+-]{1,40})$/,
    "Invalid format identifier."
  );

export const downloadQuerySchema = z.object({
  url: z.string().trim().min(1).max(2048),
  format: formatIdSchema,
  title: z.string().trim().max(180).optional(),
  ext: z
    .string()
    .trim()
    .regex(/^(mp4|webm|mkv|mp3|m4a|opus|aac)$/i)
    .optional(),
});

export type DownloadQuery = z.infer<typeof downloadQuerySchema>;
