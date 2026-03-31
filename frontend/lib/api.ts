/**
 * Returns the base URL for API calls.
 * In development, calls FastAPI directly at :8000 to bypass
 * Next.js rewrite proxy limitations (body size, timeout).
 * In production, uses relative paths (same origin).
 */
export function getApiBase(): string {
  if (typeof window !== "undefined" && window.location.port === "3000") {
    return "http://localhost:8000";
  }
  return "";
}

export function apiUrl(path: string): string {
  return `${getApiBase()}${path}`;
}
