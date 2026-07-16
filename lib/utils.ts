import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges Tailwind classes intelligently, resolving conflicts */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format number with K/M/B suffix */
export function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

/** Format bytes to human-readable string */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

/** Format duration in seconds to mm:ss */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Generate a random API key (raw, secret — only ever shown once to the user) */
export function generateApiKey(): string {
  const prefix = "vx";
  const random = Array.from(crypto.getRandomValues(new Uint8Array(24)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${prefix}_${random}`;
}

/**
 * Deterministic SHA-256 hash of an API key, hex-encoded.
 * We store only this hash in the database — never the raw key — so a
 * database read (backup leak, SQL injection, etc.) can't be used to
 * impersonate a user's API access.
 *
 * Uses Web Crypto (available in both the Node.js and Edge runtimes),
 * so this is safe to call from any Next.js API route.
 */
export async function hashApiKey(rawKey: string): Promise<string> {
  const data = new TextEncoder().encode(rawKey);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Non-secret prefix of a raw API key, safe to store/display for identification. */
export function apiKeyPrefix(rawKey: string): string {
  return rawKey.slice(0, 10); // e.g. "vx_a1b2c3"
}

/** Truncate text with ellipsis */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length)}…`;
}

/** Sleep for n milliseconds */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Email domain typo detection ─────────────────────────────────────────────

const COMMON_DOMAINS = [
  "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
  "icloud.com", "protonmail.com", "live.com", "me.com", "msn.com",
  "aol.com", "mail.com", "googlemail.com",
]

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) => [i])
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

/**
 * Returns a suggested corrected email if the domain looks like a typo.
 * e.g. "user@gmial.com" → "user@gmail.com"
 */
export function suggestEmailCorrection(email: string): string | null {
  const atIdx = email.lastIndexOf("@")
  if (atIdx < 1) return null
  const local = email.slice(0, atIdx)
  const domain = email.slice(atIdx + 1).toLowerCase()
  if (!domain.includes(".")) return null
  if (COMMON_DOMAINS.includes(domain)) return null // already correct

  let best: string | null = null
  let bestDist = Infinity
  for (const d of COMMON_DOMAINS) {
    const dist = levenshtein(domain, d)
    if (dist < bestDist && dist <= 2) {
      bestDist = dist
      best = d
    }
  }
  return best ? `${local}@${best}` : null
}

/** Debounce function */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
