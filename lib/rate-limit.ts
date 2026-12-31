/**
 * Simple in-memory token bucket rate limiter.
 * Keeps self-hosted and shared instances responsive and protected from bursts.
 */
interface Bucket {
  tokens: number;
  lastRefill: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class TokenBucketLimiter {
  private buckets = new Map<string, Bucket>();
  private readonly capacity: number;
  private readonly refillRatePerMs: number;
  private readonly maxBuckets = 2000;

  constructor(options: { capacity: number; refillPerMinute: number }) {
    this.capacity = options.capacity;
    this.refillRatePerMs = options.refillPerMinute / 60_000;
  }

  consume(key: string): RateLimitResult {
    const now = Date.now();
    this.pruneIfNeeded(now);

    const existing = this.buckets.get(key);
    let tokens = existing ? existing.tokens : this.capacity;
    let lastRefill = existing ? existing.lastRefill : now;

    const elapsed = Math.max(0, now - lastRefill);
    tokens = Math.min(this.capacity, tokens + elapsed * this.refillRatePerMs);
    lastRefill = now;

    if (tokens >= 1) {
      tokens -= 1;
      this.buckets.set(key, { tokens, lastRefill });
      return {
        allowed: true,
        remaining: Math.floor(tokens),
        retryAfterSeconds: 0,
      };
    }

    this.buckets.set(key, { tokens, lastRefill });
    const msUntilNextToken = (1 - tokens) / this.refillRatePerMs;
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil(msUntilNextToken / 1000)),
    };
  }

  private pruneIfNeeded(now: number) {
    if (this.buckets.size < this.maxBuckets) return;
    const staleThreshold = now - 10 * 60_000;
    for (const [key, bucket] of this.buckets.entries()) {
      if (bucket.lastRefill < staleThreshold) {
        this.buckets.delete(key);
      }
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "local";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

// Keep limiter singletons across Next.js route invocations in the same process
const globalForLimiters = globalThis as typeof globalThis & {
  __saveitExtractLimiter?: TokenBucketLimiter;
  __saveitDownloadLimiter?: TokenBucketLimiter;
};

export const extractLimiter =
  globalForLimiters.__saveitExtractLimiter ??
  (globalForLimiters.__saveitExtractLimiter = new TokenBucketLimiter({
    capacity: 10,
    refillPerMinute: 12,
  }));

export const downloadLimiter =
  globalForLimiters.__saveitDownloadLimiter ??
  (globalForLimiters.__saveitDownloadLimiter = new TokenBucketLimiter({
    capacity: 15,
    refillPerMinute: 18,
  }));
