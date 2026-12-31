"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Download,
  ExternalLink,
  Film,
  Loader2,
  Music2,
  Sparkles,
} from "lucide-react";
import { PLATFORM_META } from "@/lib/platforms";
import type {
  ApiErrorResponse,
  ExtractResponse,
  NormalizedFormat,
} from "@/lib/types";
import { cn, formatBytes, formatDuration } from "@/lib/utils";
import { PlatformIcon } from "./PlatformIcons";

interface ResultCardProps {
  data: ExtractResponse;
  sourceUrl: string;
  onSaved: (format: NormalizedFormat) => void;
}

export function ResultCard({ data, sourceUrl, onSaved }: ResultCardProps) {
  const videoFormats = useMemo(
    () => data.formats.filter((f) => f.kind === "video"),
    [data.formats]
  );
  const audioFormats = useMemo(
    () => data.formats.filter((f) => f.kind === "audio"),
    [data.formats]
  );

  const [tab, setTab] = useState<"video" | "audio">(
    videoFormats.length > 0 ? "video" : "audio"
  );
  const [selectedId, setSelectedId] = useState<string>(
    videoFormats[0]?.id ?? audioFormats[0]?.id ?? data.formats[0]?.id ?? ""
  );
  const [thumbFailed, setThumbFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [justStarted, setJustStarted] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const activeList = tab === "video" ? videoFormats : audioFormats;
  const selectedFormat =
    activeList.find((f) => f.id === selectedId) ??
    data.formats.find((f) => f.id === selectedId) ??
    activeList[0] ??
    data.formats[0];

  const meta = PLATFORM_META[data.platform];

  const handleTabChange = (nextTab: "video" | "audio") => {
    setTab(nextTab);
    const list = nextTab === "video" ? videoFormats : audioFormats;
    if (list[0]) setSelectedId(list[0].id);
    setDownloadError(null);
  };

  const handleDownload = async () => {
    if (!selectedFormat || downloading) return;
    setDownloading(true);
    setDownloadError(null);
    setJustStarted(false);

    const params = new URLSearchParams({
      url: data.webpageUrl || sourceUrl,
      format: selectedFormat.id,
      title: data.title.slice(0, 140),
      ext: selectedFormat.ext,
    });
    const endpoint = `/api/download?${params.toString()}`;

    try {
      // Pre-flight via fetch so JSON errors (rate limit, missing ffmpeg, size cap, etc.)
      // render as friendly inline messages instead of sending the browser to a raw JSON tab.
      const response = await fetch(endpoint);

      if (!response.ok) {
        let message = "Couldn't start the download. Please try again.";
        try {
          const errJson = (await response.json()) as Partial<ApiErrorResponse>;
          if (errJson.error) message = errJson.error;
        } catch {
          // Non-JSON error body
        }
        setDownloadError(message);
        setDownloading(false);
        return;
      }

      // Extract safe filename from Content-Disposition if available
      const disposition = response.headers.get("content-disposition") || "";
      const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
      const asciiMatch = /filename="([^"]+)"/i.exec(disposition);
      const filename = utf8Match
        ? decodeURIComponent(utf8Match[1])
        : asciiMatch?.[1] || `saveit-media.${selectedFormat.ext}`;

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);

      setJustStarted(true);
      onSaved(selectedFormat);
      window.setTimeout(() => setJustStarted(false), 3500);
    } catch {
      setDownloadError(
        "Connection dropped while downloading. Check your network and try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mt-5 overflow-hidden rounded-[22px] bg-white p-4 text-left shadow-card sm:p-5">
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* Thumbnail */}
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-[16px] bg-tile sm:w-[230px]">
          {data.thumbnail && !thumbFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.thumbnail}
              alt={data.title}
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-brand-700">
              <PlatformIcon platform={data.platform} className="h-8 w-8 opacity-75" />
              <span className="text-[12px] font-medium text-ink-mute">
                {meta.name} media
              </span>
            </div>
          )}

          {data.duration ? (
            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-ink-strong/85 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
              <Clock className="h-3 w-3" />
              {formatDuration(data.duration)}
            </span>
          ) : null}
        </div>

        {/* Metadata + Actions */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold",
                meta.accentBg,
                meta.accentText
              )}
            >
              <PlatformIcon platform={data.platform} className="h-3.5 w-3.5" />
              {meta.name}
            </span>

            {data.isPlaylist && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-[12px] font-semibold text-gold-700">
                <Sparkles className="h-3 w-3" />
                First playlist video
              </span>
            )}

            {data.uploader && (
              <span className="truncate text-[13px] font-medium text-ink-mute">
                {data.uploader}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 line-clamp-2 text-[19px] font-bold leading-[1.25] tracking-[-0.02em] text-ink-strong">
            {data.title}
          </h3>

          <a
            href={data.webpageUrl || sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex w-fit items-center gap-1 text-[12.5px] font-medium text-ink-mute hover:text-brand-600"
          >
            Open original
            <ExternalLink className="h-3 w-3" />
          </a>

          {/* Video / Audio segmented control */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex rounded-full bg-tile p-1"
              role="tablist"
              aria-label="Media format type"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "video"}
                disabled={videoFormats.length === 0}
                onClick={() => handleTabChange("video")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all disabled:opacity-40",
                  tab === "video"
                    ? "bg-white text-ink-strong shadow-sm"
                    : "text-ink-mute hover:text-ink-strong"
                )}
              >
                <Film className="h-3.5 w-3.5" />
                Video (MP4)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "audio"}
                disabled={audioFormats.length === 0}
                onClick={() => handleTabChange("audio")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all disabled:opacity-40",
                  tab === "audio"
                    ? "bg-white text-ink-strong shadow-sm"
                    : "text-ink-mute hover:text-ink-strong"
                )}
              >
                <Music2 className="h-3.5 w-3.5" />
                Audio (MP3 / M4A)
              </button>
            </div>

            {selectedFormat && (
              <span className="font-mono text-[12px] font-medium text-ink-mute tabular-nums">
                {formatBytes(selectedFormat.filesize, selectedFormat.isEstimatedSize)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Format / Quality selector pills */}
      <div className="mt-5 border-t border-line pt-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {activeList.map((fmt) => {
            const active = selectedFormat?.id === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => {
                  setSelectedId(fmt.id);
                  setDownloadError(null);
                }}
                className={cn(
                  "flex flex-col items-start rounded-[14px] px-3.5 py-2.5 text-left transition-all",
                  active
                    ? "bg-brand-50 ring-2 ring-brand-600"
                    : "bg-tile hover:bg-mist"
                )}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-mono text-[12px] font-bold uppercase text-brand-700">
                    {fmt.ext}
                  </span>
                  {fmt.requiresFfmpeg && (
                    <span
                      title="Uses ffmpeg on server to merge or convert"
                      className="rounded-full bg-gold-100 px-1.5 py-0.5 text-[10px] font-semibold text-gold-700"
                    >
                      HQ
                    </span>
                  )}
                </div>
                <span className="mt-0.5 text-[13.5px] font-bold tracking-[-0.015em] text-ink-strong">
                  {fmt.quality}
                </span>
                <span className="font-mono text-[11px] font-medium text-ink-mute tabular-nums">
                  {formatBytes(fmt.filesize, fmt.isEstimatedSize)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Download CTA bar */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-ink-mute">
            {selectedFormat?.requiresMerge
              ? "High-res streams are merged cleanly via ffmpeg before streaming to you."
              : selectedFormat?.ext === "mp3"
              ? "Audio is converted cleanly via ffmpeg before streaming to you."
              : "Direct stream proxy — starts saving immediately with no watermark added."}
          </p>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || !selectedFormat}
            className="btn-primary h-12 shrink-0 px-6 text-[15px] disabled:opacity-65"
          >
            {downloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing stream…
              </>
            ) : justStarted ? (
              <>
                <Check className="h-4 w-4" />
                Saved to device
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download {selectedFormat ? selectedFormat.ext.toUpperCase() : ""}
              </>
            )}
          </button>
        </div>

        {downloadError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-[14px] bg-danger-soft px-3.5 py-3 text-[13.5px] font-medium text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{downloadError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
