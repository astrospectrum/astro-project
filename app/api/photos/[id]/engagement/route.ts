import { galleryOrigin, publicGalleryRequest } from "@/server/public-gallery";
import { NextRequest, NextResponse } from "next/server";
import { getPhotoEngagement } from "@/server/photos.service";
import {
  getAuthenticatedUser,
  resolveGuestToken,
} from "@/server/auth.helper";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const photoId = Number(id);

  if (!Number.isInteger(photoId)) {
    return NextResponse.json({ error: "Invalid photo id" }, { status: 400 });
  }

  if (galleryOrigin) {
    if (req.headers.has("X-Astrospectrum-Gallery")) {
      return NextResponse.json({ error: "Gallery origin points to itself" }, { status: 508 });
    }
    return NextResponse.json(await publicGalleryRequest(`/${photoId}/engagement`));
  }

  const user = await getAuthenticatedUser(req);
  const guest = resolveGuestToken(req);

  const engagement = await getPhotoEngagement(
    photoId,
    user?.id,
    guest.token,
  );

  return NextResponse.json(engagement);
}

