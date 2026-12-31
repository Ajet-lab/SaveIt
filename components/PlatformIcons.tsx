import { useId } from "react";
import type { Platform } from "@/lib/types";
import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
}

/**
 * Bold SaveIt emblem tuned for Cobalt Studio:
 * an electric Royal Cobalt squircle holding a chunky pure-white downward arrow
 * with a bright Amber-Gold notch and curved catch tray — pops clearly on both
 * white surfaces and deep cobalt hero headers.
 */
export function SaveItLogo({ className }: IconProps) {
  const gradId = useId();
  const shineId = useId();

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="4"
          y1="2"
          x2="36"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E40AF" />
        </linearGradient>
        <linearGradient
          id={shineId}
          x1="20"
          y1="1"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Bold rounded squircle badge */}
      <rect width="40" height="40" rx="11" fill={`url(#${gradId})`} />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke={`url(#${shineId})`}
        strokeWidth="1.2"
      />

      {/* Dynamic solid white downward arrow */}
      <path
        d="M16.2 8.2C16.2 7.2 17 6.4 18 6.4H22C23 6.4 23.8 7.2 23.8 8.2V17.6H27.7C29.1 17.6 29.8 19.3 28.8 20.3L21.3 27.9C20.6 28.6 19.4 28.6 18.7 27.9L11.2 20.3C10.2 19.3 10.9 17.6 12.3 17.6H16.2V8.2Z"
        fill="#FFFFFF"
      />

      {/* Crisp amber-gold speed notch inside the arrow shaft */}
      <path
        d="M20 10.5L22.3 13.3H17.7L20 10.5Z"
        fill="#FBBF24"
      />

      {/* Curved amber-gold catch tray anchoring the arrow */}
      <path
        d="M11 30.8C13.6 32.7 16.7 33.6 20 33.6C23.3 33.6 26.4 32.7 29 30.8"
        stroke="#FBBF24"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function YouTubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

export function TikTokIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
    </svg>
  );
}

export function SnapchatIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path d="M12.166 2c-3.09 0-5.41 2.27-5.41 5.66 0 .87.1 1.85.15 2.43-.26.13-.66.16-1.08.05-.34-.09-.7-.05-.94.15-.26.22-.33.58-.17.9.16.32.57.64 1.15.82.36.11.61.26.64.45.05.3-.21.74-.7 1.32-.95 1.11-2.29 2.02-3.44 2.34-.38.11-.52.45-.4.77.12.33.54.62 1.21.78.26.06.47.18.56.37.09.18.12.44.2.72.09.31.34.51.67.51.23 0 .51-.07.88-.12.41-.05.91-.08 1.54.08.66.17 1.21.6 1.83 1.07.83.64 1.77 1.35 3.31 1.35s2.48-.71 3.31-1.35c.62-.47 1.17-.9 1.83-1.07.63-.16 1.13-.13 1.54-.08.37.05.65.12.88.12.33 0 .58-.2.67-.51.08-.28.11-.54.2-.72.09-.19.3-.31.56-.37.67-.16 1.09-.45 1.21-.78.12-.32-.02-.66-.4-.77-1.15-.32-2.49-1.23-3.44-2.34-.49-.58-.75-1.02-.7-1.32.03-.19.28-.34.64-.45.58-.18.99-.5 1.15-.82.16-.32.09-.68-.17-.9-.24-.2-.6-.24-.94-.15-.42.11-.82.08-1.08-.05.05-.58.15-1.56.15-2.43C17.576 4.27 15.256 2 12.166 2Z" />
    </svg>
  );
}

export function PlatformIcon({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  switch (platform) {
    case "youtube":
      return <YouTubeIcon className={className} />;
    case "tiktok":
      return <TikTokIcon className={className} />;
    case "instagram":
      return <InstagramIcon className={className} />;
    case "snapchat":
      return <SnapchatIcon className={className} />;
  }
}
