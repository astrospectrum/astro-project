import { galleryOrigin, publicGalleryRequest } from "@/server/public-gallery";
import PhotoViewer from "@/components/PhotoViewer";
import {
  getApprovedPhotos,
  getPhotoById,
} from "@/server/photos.service";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const cookieStore = await cookies();
  const { id } = await params;
  const photoId = Number(id);

  if (!Number.isInteger(photoId)) notFound();

  const userId = session?.user?.id;
  const anonymousToken = cookieStore.get("astro_guest")?.value;

  const [currentPhoto, recentPhotosRes] = galleryOrigin ? await loadPublicViewer(photoId) : await Promise.all([
    getPhotoById(photoId, userId, anonymousToken, { approvedOnly: true }).catch(() => null),
    getApprovedPhotos(1, 20).catch(() => ({ photos: [] })),
  ]);

  if (!currentPhoto) notFound();

  const recentPhotos = Array.isArray(recentPhotosRes)
    ? recentPhotosRes
    : recentPhotosRes?.photos || [];

  // A shared link or a shuffled gallery can point beyond the latest twenty.
  const viewerPhotos = recentPhotos.some((item: { id: number }) => item.id === photoId)
    ? recentPhotos
    : [currentPhoto, ...recentPhotos];

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[9999] overflow-hidden bg-black">
      <PhotoViewer
        photos={viewerPhotos}
        initialId={photoId}
        stats={{
          avg: currentPhoto.ratingAverage ?? 0,
          total: currentPhoto.ratingCount ?? 0,
          likes: currentPhoto.likeCount ?? 0,
          comments: currentPhoto.commentCount ?? 0,
        }}
        initialEngagement={{
          ratingAverage: currentPhoto.ratingAverage ?? 0,
          ratingCount: currentPhoto.ratingCount ?? 0,
          viewerRating: currentPhoto.viewerRating ?? null,
          likeCount: currentPhoto.likeCount ?? 0,
          viewerLiked: Boolean(currentPhoto.viewerLiked),
          commentCount: currentPhoto.commentCount ?? 0,
        }}
        session={session}
      />
    </div>
  );
}

// The public detail API also serves individual records. Only open a photo
// after confirming it is in the published feed.
async function loadPublicViewer(photoId: number) {
  const photos = [];
  for (let page = 1; ; page++) {
    const batch = await getApprovedPhotos(page, 50);
    if (!Array.isArray(batch) || !batch.length) break;
    photos.push(...batch);
    if (batch.some(photo => photo.id === photoId)) {
      const details = await publicGalleryRequest(`/${photoId}`);
      return [details, photos] as const;
    }
    if (batch.length < 50) break;
  }
  return [null, photos] as const;
}
