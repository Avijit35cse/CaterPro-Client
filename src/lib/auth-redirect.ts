/**
 * Returns a same-origin relative path from a `next` query parameter, or null
 * when the value could navigate off-site. Backslashes, protocol-relative
 * values, and control characters are rejected (including after decoding).
 */
export function getSafeAuthNextPath(search: string): string | null {
  const next = new URLSearchParams(search).get("next");
  if (!next) return null;

  const isSafeRelative = (value: string): boolean =>
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\u0000-\u001F\u007F]/.test(value);

  if (!isSafeRelative(next)) return null;

  try {
    const decoded = decodeURIComponent(next);
    if (!isSafeRelative(decoded) || decoded.startsWith("//")) return null;
  } catch {
    return null;
  }

  return next;
}
