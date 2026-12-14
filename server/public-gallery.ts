import "server-only";

import type { CursorPhotosOptions, PaginatedPhotosResult } from "./photos.service";

// Database-backed deployments always read their own records. Never forward
// local login cookies, guest identifiers or write requests to the public feed.
export const galleryOrigin = !process.env.DATABASE_URL && process.env.GALLERY_API_ORIGIN
  ? new URL(process.env.GALLERY_API_ORIGIN).origin
  : null;

export async function publicGalleryRequest(path: string) {
  if (!galleryOrigin) throw new Error("No public gallery configured");
  const response = await fetch(`${galleryOrigin}/api/photos${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    headers: { "X-Astrospectrum-Gallery": "1" },
  });
  if (!response.ok) throw new Error(`Gallery API returned ${response.status}`);
  return response.json();
}

export async function publicGalleryPage(options: CursorPhotosOptions): Promise<PaginatedPhotosResult> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value != null) params.set(key, String(value));
  }
  const result = await publicGalleryRequest(`?${params}`);
  if (!Array.isArray(result?.photos)) throw new Error("Invalid gallery response");
  return result;
}
