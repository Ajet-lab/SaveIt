"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DitherCanvasProps {
  variant?: "hero" | "horizon";
  className?: string;
}

/**
 * Deterministic Bayer 4x4 pixel-dithered texture in crisp Electric Cobalt -> Ice -> White
 * (and White -> Cobalt -> Deep Ink for the footer horizon), keeping the center text
 * zone completely free of distracting sparks.
 */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function DitherCanvas({
  variant = "hero",
  className,
}: DitherCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pixelSize = variant === "hero" ? 6 : 7;
    const cols = 160;
    const rows = variant === "hero" ? 64 : 42;
    canvas.width = cols * pixelSize;
    canvas.height = rows * pixelSize;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const stops =
      variant === "hero"
        ? ["#1e40af", "#2563eb", "#3b82f6", "#60a5fa", "#bfdbfe", "#ffffff"]
        : ["#ffffff", "#dbeafe", "#60a5fa", "#2563eb", "#1e3a8a", "#0b1221"];

    for (let y = 0; y < rows; y++) {
      const t = y / Math.max(1, rows - 1);
      const scaled = t * (stops.length - 1);
      const idx = Math.floor(scaled);
      const frac = scaled - idx;

      for (let x = 0; x < cols; x++) {
        const threshold = (BAYER_4X4[y % 4][x % 4] + 0.5) / 16;
        const chosenIndex =
          frac > threshold ? Math.min(stops.length - 1, idx + 1) : idx;

        // Keep amber-gold sparks strictly on the outer margins away from center text
        const nx = x / Math.max(1, cols - 1);
        const outsideTextZone = nx < 0.2 || nx > 0.8;
        const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        const isSpark =
          outsideTextZone &&
          variant === "horizon" &&
          t > 0.3 &&
          t < 0.78 &&
          hash % 150 === 0;

        if (isSpark) {
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = "#fbbf24";
        } else if (variant === "hero") {
          // Very subtle airy pixel shimmer in the upper sky fading into pure white
          const alpha =
            t < 0.62 ? 0.14 : Math.max(0, 0.14 * (1 - (t - 0.62) / 0.38));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#ffffff";
        } else {
          ctx.globalAlpha = 1;
          ctx.fillStyle = stops[chosenIndex];
        }

        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      }
    }

    ctx.globalAlpha = 1;
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none h-full w-full object-cover",
        className
      )}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
