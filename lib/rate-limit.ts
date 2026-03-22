type Bucket = { count: number; resetAt: number };

const globalBuckets = globalThis as typeof globalThis & {
  __rateLimitBuckets?: Map<string, Bucket>;
};

function getBuckets() {
  if (!globalBuckets.__rateLimitBuckets) {
    globalBuckets.__rateLimitBuckets = new Map();
  }
  return globalBuckets.__rateLimitBuckets;
}

/**
 * Simple fixed-window limiter (best-effort on multi-instance serverless).
 * Pair with stricter limits at the edge (e.g. Vercel Firewall) for production.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const buckets = getBuckets();
  const existing = buckets.get(key);
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= limit) return false;
  existing.count += 1;
  return true;
}

export function clientKey(headers: Headers, fallback = "anon"): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? fallback;
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp;
  return fallback;
}
