import { spawn } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { buildContentDisposition, parseAndValidateUrl } from "@/lib/platforms";
import { downloadLimiter, getClientIp } from "@/lib/rate-limit";
import { downloadQuerySchema, type ApiErrorResponse } from "@/lib/types";
import {
  buildDownloadPlan,
  DOWNLOAD_TIMEOUT_MS,
  getYtDlpBinary,
  mapYtDlpError,
  MAX_DOWNLOAD_BYTES,
} from "@/lib/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  opus: "audio/ogg",
};

function jsonError(body: ApiErrorResponse, status: number, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, { status, headers: extraHeaders });
}

function killProcessSafely(proc: ReturnType<typeof spawn>) {
  if (!proc.killed && proc.exitCode === null) {
    try {
      proc.kill("SIGTERM");
    } catch {
      // Process may have already exited
    }
  }
}

async function cleanupDir(dirPath: string | null) {
  if (!dirPath) return;
  try {
    await fsp.rm(dirPath, { recursive: true, force: true });
  } catch {
    // Ignore best-effort cleanup errors
  }
}

export async function GET(request: Request) {
  // 1. Rate-limit downloads by client IP
  const limit = downloadLimiter.consume(getClientIp(request));
  if (!limit.allowed) {
    return jsonError(
      {
        error: `Too many downloads started at once. Wait ${limit.retryAfterSeconds}s and try again.`,
        code: "RATE_LIMITED",
        retryAfter: limit.retryAfterSeconds,
      },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) }
    );
  }

  // 2. Validate query params with Zod
  const { searchParams } = new URL(request.url);
  const parsedQuery = downloadQuerySchema.safeParse({
    url: searchParams.get("url") ?? "",
    format: searchParams.get("format") ?? "",
    title: searchParams.get("title") ?? undefined,
    ext: searchParams.get("ext") ?? undefined,
  });

  if (!parsedQuery.success) {
    return jsonError(
      {
        error: "Missing or invalid download parameters.",
        code: "INVALID_URL",
      },
      400
    );
  }

  // 3. Enforce strict hostname allowlist on target URL
  const parsedUrl = parseAndValidateUrl(parsedQuery.data.url);
  if (!parsedUrl) {
    return jsonError(
      {
        error: "Only YouTube, TikTok, Instagram, and Snapchat links are supported.",
        code: "UNSUPPORTED_URL",
      },
      400
    );
  }

  const requestedExt = parsedQuery.data.ext?.toLowerCase();
  const plan = buildDownloadPlan(parsedUrl, parsedQuery.data.format);
  const outputExt = requestedExt || plan.outputExt;

  // --- Path A: Direct stdout streaming proxy (zero temp disk, zero full-file buffering) ---
  if (plan.mode === "stream") {
    const proc = spawn(getYtDlpBinary(), plan.args, {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let stderrBuffer = "";
    let bytesSent = 0;
    let settled = false;

    const timeoutTimer = setTimeout(() => {
      killProcessSafely(proc);
    }, DOWNLOAD_TIMEOUT_MS);

    const onAbort = () => {
      killProcessSafely(proc);
      clearTimeout(timeoutTimer);
    };
    request.signal.addEventListener("abort", onAbort, { once: true });

    proc.stderr?.on("data", (chunk: Buffer) => {
      if (stderrBuffer.length < 4096) {
        stderrBuffer += chunk.toString("utf8");
      }
    });

    // Wait for the very first chunk so we can return proper JSON errors if yt-dlp fails
    // before streaming headers are committed to the client.
    const firstChunkResult = await new Promise<
      | { ok: true; chunk: Buffer }
      | { ok: false; error: unknown }
    >((resolve) => {
      const cleanupPreStream = () => {
        proc.stdout?.off("data", onFirstData);
        proc.off("error", onError);
        proc.off("close", onClose);
      };

      const onFirstData = (chunk: Buffer) => {
        if (settled) return;
        settled = true;
        // Pause stdout until ReadableStream pull attaches consumers
        proc.stdout?.pause();
        cleanupPreStream();
        resolve({ ok: true, chunk });
      };

      const onError = (err: Error) => {
        if (settled) return;
        settled = true;
        cleanupPreStream();
        resolve({ ok: false, error: err });
      };

      const onClose = (code: number | null, signal: string | null) => {
        if (settled) return;
        settled = true;
        cleanupPreStream();
        resolve({
          ok: false,
          error: {
            stderr: stderrBuffer,
            killed: signal === "SIGTERM",
            signal,
            message: `yt-dlp exited with code ${code ?? "unknown"}`,
          },
        });
      };

      proc.stdout?.on("data", onFirstData);
      proc.on("error", onError);
      proc.on("close", onClose);
    });

    if (!firstChunkResult.ok) {
      clearTimeout(timeoutTimer);
      request.signal.removeEventListener("abort", onAbort);
      const mapped = mapYtDlpError(firstChunkResult.error, parsedUrl.platform);
      return jsonError({ error: mapped.message, code: mapped.code }, mapped.status);
    }

    bytesSent += firstChunkResult.chunk.byteLength;
    if (bytesSent > MAX_DOWNLOAD_BYTES) {
      killProcessSafely(proc);
      clearTimeout(timeoutTimer);
      request.signal.removeEventListener("abort", onAbort);
      return jsonError(
        {
          error: `File exceeds the ${Math.round(MAX_DOWNLOAD_BYTES / (1024 * 1024))} MB size cap.`,
          code: "FILE_TOO_LARGE",
        },
        413
      );
    }

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        let closed = false;

        const finish = () => {
          if (closed) return;
          closed = true;
          clearTimeout(timeoutTimer);
          request.signal.removeEventListener("abort", onAbort);
        };

        controller.enqueue(new Uint8Array(firstChunkResult.chunk));

        proc.stdout?.on("data", (chunk: Buffer) => {
          if (closed) return;
          bytesSent += chunk.byteLength;
          if (bytesSent > MAX_DOWNLOAD_BYTES) {
            killProcessSafely(proc);
            finish();
            controller.error(new Error("Download exceeded server size cap."));
            return;
          }
          controller.enqueue(new Uint8Array(chunk));
        });

        proc.stdout?.on("end", () => {
          if (closed) return;
          finish();
          controller.close();
        });

        proc.stdout?.on("error", (err) => {
          if (closed) return;
          finish();
          controller.error(err);
        });

        proc.on("error", (err) => {
          if (closed) return;
          finish();
          controller.error(err);
        });

        proc.stdout?.resume();
      },
      cancel() {
        killProcessSafely(proc);
        clearTimeout(timeoutTimer);
        request.signal.removeEventListener("abort", onAbort);
      },
    });

    const contentType = MIME_BY_EXT[outputExt] || "application/octet-stream";
    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": buildContentDisposition(
          parsedQuery.data.title,
          outputExt
        ),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // --- Path B: Muxed high-res MP4 / MP3 / M4A conversion via short-lived temp file ---
  // ffmpeg needs a seekable file to write valid MP4 moov atoms & MP3 ID3 tags.
  // Once written, we stream it with fs.createReadStream (still zero full-file RAM buffering)
  // and immediately remove the temp directory when the response completes or aborts.
  let tempDir: string | null = null;
  try {
    tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "saveit-"));
    const tempTemplate = path.join(tempDir, "media.%(ext)s");
    const tempPlan = buildDownloadPlan(parsedUrl, parsedQuery.data.format, tempTemplate);

    await new Promise<void>((resolve, reject) => {
      const proc = spawn(getYtDlpBinary(), tempPlan.args, {
        stdio: ["ignore", "ignore", "pipe"],
        windowsHide: true,
      });

      let stderrBuffer = "";
      let finished = false;

      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          killProcessSafely(proc);
          reject({ killed: true, signal: "SIGTERM", stderr: stderrBuffer });
        }
      }, DOWNLOAD_TIMEOUT_MS);

      const onAbort = () => {
        if (!finished) {
          finished = true;
          killProcessSafely(proc);
          clearTimeout(timer);
          reject({ killed: true, signal: "SIGTERM", stderr: "Client aborted download" });
        }
      };

      request.signal.addEventListener("abort", onAbort, { once: true });

      proc.stderr?.on("data", (chunk: Buffer) => {
        if (stderrBuffer.length < 4096) {
          stderrBuffer += chunk.toString("utf8");
        }
      });

      proc.on("error", (err) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        request.signal.removeEventListener("abort", onAbort);
        reject(err);
      });

      proc.on("close", (code, signal) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        request.signal.removeEventListener("abort", onAbort);
        if (code === 0) {
          resolve();
        } else {
          reject({
            stderr: stderrBuffer,
            killed: signal === "SIGTERM",
            signal,
            message: `yt-dlp exited with code ${code ?? "unknown"}`,
          });
        }
      });
    });

    const files = await fsp.readdir(tempDir);
    const outputFile = files.find(
      (name) => name.startsWith("media.") && !name.endsWith(".part") && !name.endsWith(".ytdl")
    );

    if (!outputFile) {
      await cleanupDir(tempDir);
      return jsonError(
        {
          error:
            "File was skipped because it exceeded the server size limit or couldn't be merged.",
          code: "FILE_TOO_LARGE",
        },
        413
      );
    }

    const fullPath = path.join(tempDir, outputFile);
    const stat = await fsp.stat(fullPath);

    if (stat.size > MAX_DOWNLOAD_BYTES) {
      await cleanupDir(tempDir);
      return jsonError(
        {
          error: `File exceeds the ${Math.round(MAX_DOWNLOAD_BYTES / (1024 * 1024))} MB size cap.`,
          code: "FILE_TOO_LARGE",
        },
        413
      );
    }

    const detectedExt =
      path.extname(outputFile).replace(".", "").toLowerCase() || tempPlan.outputExt;
    const contentType = MIME_BY_EXT[detectedExt] || "application/octet-stream";

    const dirToClean = tempDir;
    tempDir = null; // Ownership transferred to stream lifecycle
    let cleaned = false;
    const safeClean = () => {
      if (cleaned) return;
      cleaned = true;
      void cleanupDir(dirToClean);
    };

    const nodeStream = fs.createReadStream(fullPath);
    const webStream = new ReadableStream<Uint8Array>({
      start(controller) {
        nodeStream.on("data", (chunk: Buffer | string) => {
          const bytes = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
          controller.enqueue(new Uint8Array(bytes));
        });
        nodeStream.on("end", () => {
          safeClean();
          controller.close();
        });
        nodeStream.on("error", (err) => {
          safeClean();
          controller.error(err);
        });
      },
      cancel() {
        nodeStream.destroy();
        safeClean();
      },
    });

    return new Response(webStream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(stat.size),
        "Content-Disposition": buildContentDisposition(
          parsedQuery.data.title,
          detectedExt
        ),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    await cleanupDir(tempDir);
    const mapped = mapYtDlpError(err, parsedUrl.platform);
    return jsonError({ error: mapped.message, code: mapped.code }, mapped.status);
  }
}
