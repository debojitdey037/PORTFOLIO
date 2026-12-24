export const API_BASE = import.meta.env.VITE_API_URL || "/api";

export const SERVER_ORIGIN = API_BASE.startsWith("http")
  ? API_BASE.replace(/\/api\/?$/, "")
  : "";

export function resolveAssetUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("data:") || url.startsWith("http")) return url;
  if ((url.startsWith("/uploads") || url.startsWith("/api")) && SERVER_ORIGIN) {
    return `${SERVER_ORIGIN}${url}`;
  }
  return url;
}
