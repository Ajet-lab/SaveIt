import { NextResponse } from "next/server";
import { parseAndValidateUrl } from "@/lib/platforms";
import { extractLimiter, getClientIp } from "@/lib/rate-limit";
import {
  extractRequestSchema,
  type ApiErrorResponse,
  type ExtractResponse,
} from "@/lib/types";
import { extractMediaInfo, YtDlpError } from "@/lib/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(body: ApiErrorResponse, status: number, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, { status, headers: extraHeaders });
}

export async function POST(request: Request) {
  // 1. Rate-limit by client IP using an in-memory token bucket
  const clientIp = getClientIp(request);
  const limit = extractLimiter.consume(clientIp);
  if (!limit.allowed) {
    return jsonError(
      {
        error: `Too many lookups in a row. Wait ${limit.retryAfterSeconds}s and try again.`,
        code: "RATE_LIMITED",
        retryAfter: limit.retryAfterSeconds,
      },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) }
    );
  }

  // 2. Parse and validate JSON body with Zod
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError(
      { error: "Request body must be valid JSON.", code: "INVALID_URL" },
      400
    );
  }

  const validated = extractRequestSchema.safeParse(rawBody);
  if (!validated.success) {
    return jsonError(
      {
        error: validated.error.issues[0]?.message || "Paste a valid video link.",
        code: "INVALID_URL",
      },
      400
    );
  }

  // 3. Enforce strict hostname allowlist & scheme validation
  const parsedUrl = parseAndValidateUrl(validated.data.url);
  if (!parsedUrl) {
    return jsonError(
      {
        error:
          "That link isn't supported. Paste a YouTube, TikTok, Instagram, or Snapchat URL.",
        code: "UNSUPPORTED_URL",
      },
      400
    );
  }

  // 4. Invoke yt-dlp safely via execFile (no shell interpolation)
  try {
    const metadata: ExtractResponse = await extractMediaInfo(parsedUrl);
    return NextResponse.json(metadata, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch (err) {
    if (err instanceof YtDlpError) {
      return jsonError({ error: err.message, code: err.code }, err.status);
    }
    return jsonError(
      {
        error: "Something went wrong while reading that link. Please try again.",
        code: "EXTRACTION_FAILED",
      },
      502
    );
  }
}
