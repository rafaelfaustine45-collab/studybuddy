const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

const globalStore = globalThis.__studybuddyRateLimit || new Map();
if (!globalThis.__studybuddyRateLimit) {
  globalThis.__studybuddyRateLimit = globalStore;
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return '127.0.0.1';
}

export function checkRateLimit(
  ip,
  now = Date.now(),
  store = globalStore,
  maxRequests = MAX_REQUESTS_PER_WINDOW
) {
  const key = ip || '127.0.0.1';
  const windowStart = now - WINDOW_MS;

  if (store.size > 500) {
    for (const [entryKey, timestamps] of store.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        store.delete(entryKey);
      } else {
        store.set(entryKey, fresh);
      }
    }
  }

  const timestamps = (store.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterMs = Math.max(1000, oldest + WINDOW_MS - now);
    store.set(key, timestamps);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  timestamps.push(now);
  store.set(key, timestamps);

  return {
    allowed: true,
    remaining: maxRequests - timestamps.length,
    retryAfterSeconds: 0,
  };
}
