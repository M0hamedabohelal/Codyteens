import type { NextRequest } from 'next/server';

/**
 * Validates request Origin, Referer, and Sec-Fetch-Site against the current request Host (CSRF mitigation).
 * Rejects cross-origin POST/PUT/DELETE requests.
 */
export function validateOrigin(request: NextRequest): boolean {
  // Reject explicitly cross-site requests signaled by modern browsers
  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const host = request.headers.get('host') || request.nextUrl?.host;
  if (!host) {
    return false;
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

const IPV4_OR_IPV6_RE = /^(?:(?:\d{1,3}\.){3}\d{1,3}|[a-fA-F0-9:]+)$/;

/**
 * Extracts client IP safely for rate limiting.
 * Prioritizes platform-authenticated `request.ip` or Cloudflare `cf-connecting-ip`.
 * For `x-forwarded-for`, uses the rightmost (immediate proxy) entry rather than
 * client-spoofed leftmost entries.
 */
export function getClientIp(request: NextRequest): string {
  // 1. Next.js edge/runtime provided IP (if available on the request object)
  const reqWithIp = request as unknown as { ip?: string };
  if (reqWithIp.ip && IPV4_OR_IPV6_RE.test(reqWithIp.ip)) {
    return reqWithIp.ip;
  }

  // 2. Cloudflare authenticated connecting IP
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp && IPV4_OR_IPV6_RE.test(cfIp.trim())) {
    return cfIp.trim();
  }

  // 3. Direct upstream proxy real IP
  const realIp = request.headers.get('x-real-ip');
  if (realIp && IPV4_OR_IPV6_RE.test(realIp.trim())) {
    return realIp.trim();
  }

  // 4. X-Forwarded-For: Take the LAST entry (appended by the closest trusted proxy)
  // Leftmost entries can be forged by the client sending custom headers.
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) {
      const closestIp = parts[parts.length - 1];
      if (IPV4_OR_IPV6_RE.test(closestIp)) {
        return closestIp;
      }
    }
  }

  return '127.0.0.1';
}
