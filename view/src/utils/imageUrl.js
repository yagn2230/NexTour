import { API_BASE_URL } from "./api";

export const DEFAULT_IMAGE_FALLBACK = "/image-placeholder.svg";

export const resolveSafeImageUrl = (value) => {
  const source = typeof value === "string"
    ? value
    : value?.url || value?.src || "";
  const trimmed = typeof source === "string" ? source.trim() : "";
  if (!trimmed) return "";
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `${window.location.protocol}${trimmed}`;
  if (trimmed.startsWith("/")) return `${API_BASE_URL}${trimmed}`;
  return `${API_BASE_URL}/${trimmed}`;
};
