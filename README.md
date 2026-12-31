# SaveIt

A clean, open-source video downloader for **YouTube**, **TikTok**, **Instagram**, and **Snapchat** links. Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, `yt-dlp`, and `ffmpeg`.

> **Design note:** The layout, spacing, and visual rhythm follow an editorial bento structure paired with **Sora** typography and the **Cobalt Studio** palette — pure white (`#FFFFFF`), deep ink (`#0B1221`), electric royal cobalt (`#2563EB`), and crisp amber-gold sparks (`#F59E0B`).

---

## Features

- **URL Workbench:** Paste detection, live platform auto-detection badge (`YouTube`, `TikTok`, `Instagram`, `Snapchat`), skeleton loading state, and rich result card with thumbnail, title, duration, and uploader.
- **Format & Quality Selector:** MP4 from `144p` up to `4K` (direct progressive when available, or ffmpeg-merged high-res streams), plus `M4A` and `MP3` (`320`, `192`, `128 kbps`).
- **Real Backend Extraction (`POST /api/extract`):** Uses `execFile("yt-dlp", args)` with a strict flag allowlist, `--` argument terminator, hostname allowlist, timeout, and in-memory token-bucket rate limiting. Never constructs shell strings.
- **Safe Stream Proxy (`GET /api/download`):** Streams media directly back to the browser with RFC 5987 `Content-Disposition: attachment` headers, a 500 MB size cap (`MAX_DOWNLOAD_MB`), abort cleanup, and zero full-file buffering in Node.js memory.
- **Local History:** Recent saves persist in `localStorage` with thumbnails, original links, format labels, and relative timestamps.
- **Graceful Errors:** Clear inline messages for unsupported URLs, private/login-walled posts, rate limits, missing `yt-dlp`/`ffmpeg`, timeouts, and Snapchat extraction limits.

---

## Prerequisites

1. **Node.js 20+** and **npm**
2. **yt-dlp** (keep it updated!)
   - **macOS (Homebrew):**
     ```bash
     brew install yt-dlp
     ```
   - **pip (macOS / Linux / Windows):**
     ```bash
     pip install -U yt-dlp
     ```
   - **Windows (winget):**
     ```powershell
     winget install yt-dlp.yt-dlp
     ```
3. **ffmpeg** — required for merging high-resolution video+audio (`1080p`/`1440p`/`4K` MP4) and converting audio to `MP3`:
   - **macOS:** `brew install ffmpeg`
   - **Ubuntu/Debian:** `sudo apt install ffmpeg`
   - **Windows (winget):** `winget install Gyan.FFmpeg`

Verify both are on your `PATH`:

```bash
yt-dlp --version
ffmpeg -version
```

---

## Quick Start (Local)

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), paste a supported link, pick a quality, and click **Download**.

### Environment Variables

See `.env.example`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `COOKIES_FILE` | *(unset)* | Optional path to a Netscape-format `cookies.txt` file passed via `--cookies` to `yt-dlp`. Helpful for Instagram/TikTok clips that require a session. |
| `YTDLP_PATH` | `yt-dlp` | Custom path to the `yt-dlp` executable if it is not on `PATH`. |
| `MAX_DOWNLOAD_MB` | `500` | Maximum allowed download size in megabytes. |
| `EXTRACT_TIMEOUT_MS` | `30000` | Metadata extraction timeout in milliseconds. |
| `DOWNLOAD_TIMEOUT_MS` | `120000` | Stream/merge download timeout in milliseconds. |

---

## Quick Start (Docker)

The included `Dockerfile` bundles `node:20-bookworm-slim`, `ffmpeg`, and the latest `yt-dlp` binary running as a non-root user.

```bash
docker compose up --build
```

Or build and run directly:

```bash
docker build -t saveit .
docker run --rm -p 3000:3000 -e MAX_DOWNLOAD_MB=500 saveit
```

To pass your own cookies file in Docker:

```bash
docker run --rm -p 3000:3000 \
  -e COOKIES_FILE=/app/cookies.txt \
  -v "$(pwd)/cookies.txt:/app/cookies.txt:ro" \
  saveit
```

---

## Project Structure

```text
saveit/
├── app/
│   ├── api/
│   │   ├── download/route.ts    # Streaming proxy + temp-file mux/transcode cleanup
│   │   └── extract/route.ts     # Rate-limited yt-dlp -J metadata extractor
│   ├── globals.css              # Design system tokens & motion utilities
│   ├── layout.tsx               # Google Fonts (Sora, JetBrains Mono)
│   └── page.tsx                 # Server entry point
├── components/
│   ├── DitherCanvas.tsx         # Deterministic Bayer 4x4 pixel-dithered green canvas
│   ├── FaqSection.tsx           # Sticky asymmetric 2-column FAQ accordion
│   ├── Footer.tsx               # Pre-footer horizon CTA + dark forest botanical footer
│   ├── FormatsSection.tsx       # 3-column "Formats & quality" section
│   ├── Hero.tsx                 # Kobo-style sky gradient hero + browser-framed workbench
│   ├── HistoryDrawer.tsx        # localStorage-backed recent saves grid
│   ├── HowItWorks.tsx           # 01 / 02 / 03 numbered steps with mini UI visuals
│   ├── Navbar.tsx               # Frosted sticky header + mobile sheet drawer
│   ├── PlatformIcons.tsx        # Geometric SaveIt logo + platform SVG icons
│   ├── PlatformsGrid.tsx        # 12-column asymmetric bento grid
│   ├── ResultCard.tsx           # Thumbnail, metadata, MP4/MP3/M4A picker, download button
│   ├── Reveal.tsx               # IntersectionObserver fade/slide motion helper
│   ├── SaveItApp.tsx            # Client coordinator connecting workbench & history
│   └── UrlWorkbench.tsx         # Paste detection, platform badge, skeleton, inline errors
├── lib/
│   ├── history.ts               # SSR-safe localStorage helpers
│   ├── platforms.ts             # Strict hostname allowlist, URL & filename sanitization
│   ├── rate-limit.ts            # In-memory token bucket rate limiter
│   ├── types.ts                 # Shared TypeScript contracts & Zod schemas
│   ├── utils.ts                 # Duration, filesize, relative-time, cn helpers
│   └── ytdlp.ts                 # Safe execFile wrapper, format normalization, error mapping
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Design System Tokens

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#FFFFFF` | Page background (pure white) |
| `--tile` | `#F3F6FB` | Bento tile & closed FAQ surface |
| `--cream` | `#FFFBEB` | Soft warm amber highlight card |
| `--white` | `#FFFFFF` | Elevated card & input surface |
| `--ink-strong` | `#0B1221` | Display headings & footer ground |
| `--ink` | `#172033` | Primary body copy |
| `--ink-mute` | `#64748B` | Captions & secondary labels |
| `--brand-600` | `#2563EB` | Electric royal cobalt primary accent & CTAs |
| `--brand-700` | `#1D4ED8` | Hover state & accessible cobalt text on white |
| `--gold-500` | `#F59E0B` | Amber-gold sparks, logo accent & badges |
| `--font-sans` | `Sora` | Display headings, UI & body text |
| `--font-serif` | `Instrument Serif` (italic) | Editorial accent phrases inside headings |
| `--font-mono` | `JetBrains Mono` | Tabular sizes, durations, bitrates, URLs |

---

## Security Notes

- **No shell interpolation:** `yt-dlp` is invoked exclusively with `execFile` / `spawn` argument arrays and a `--` terminator before the user URL.
- **Strict allowlist:** Only `http:`/`https:` URLs matching known YouTube, TikTok, Instagram, and Snapchat hostnames are accepted (no credentials, no arbitrary hosts).
- **Rate limiting:** In-memory token bucket protects `/api/extract` (10 burst / 12 per min) and `/api/download` (15 burst / 18 per min) per client IP.
- **Size cap & timeouts:** Enforced on both direct stdout streams and temporary mux/transcode files, with immediate child-process termination on client disconnect.
- **Safe filenames:** `Content-Disposition` strips path separators, quotes, and control characters and provides both ASCII and UTF-8 RFC 5987 filenames.

---

## Limitations

- **Open-source self-hosting:** SaveIt is designed to run cleanly on your machine or a shared self-hosted container. If deploying publicly, consider placing it behind authentication or stricter reverse-proxy rate limits.
- **Platform terms & anti-scraping changes:** YouTube, TikTok, Instagram, and Snapchat regularly change their player logic, rate limits, and bot checks. Extraction can break without warning and typically requires updating `yt-dlp` (`pip install -U yt-dlp` or rebuilding the Docker image).
- **Snapchat support is best-effort:** Public Spotlight links may work depending on `yt-dlp`'s current extractor; private/story links generally fail and return a friendly notice instead of crashing.
- **Cookies & private content:** Login-walled or age-restricted Instagram/TikTok/YouTube posts require a valid user-supplied `COOKIES_FILE` and still depend on platform policies.
- **Browser memory on very large files:** While the server streams without buffering the entire file in Node.js memory, the client triggers downloads via `fetch()` + `Blob` so inline error messages work cleanly — very large files approaching `500 MB` may use corresponding browser memory during the save.
- **DRM content is not supported:** `yt-dlp` does not decrypt DRM-protected streams.
