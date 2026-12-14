import { galleryOrigin } from "@/server/public-gallery";
import { connection } from "next/server";
import {
  getApprovedPhotos,
  type PaginatedPhotosResult,
} from "@/server/photos.service";
import PhotosClientView from "@/components/PhotosClientView";

export type CategoryOption = {
  label: string;
  value: string;
};

const CATEGORIES: CategoryOption[] = [
  { label: "Astrophotography", value: "ASTROPHOTOGRAPHY" },
  { label: "Nature", value: "NATURE" },
  { label: "Sky", value: "SKY" },
  { label: "Moon", value: "MOON" },
  { label: "Warm", value: "WARM" },
  { label: "Street", value: "STREET" },
  { label: "Abstract", value: "ABSTRACT" },
  { label: "Other", value: "OTHER" },
];

export default async function PhotosPage() {
  await connection();
  let initialError = false;
  const initialSeed = Math.floor(Math.random() * 1000000);
  let initialData: PaginatedPhotosResult = {
    photos: [],
    nextCursor: null,
    seed: initialSeed,
  };

  try {
    initialData = await getApprovedPhotos({ seed: initialSeed, limit: 16 });
  } catch (error) {
    initialError = true;
    console.warn("Community gallery unavailable.", error);
  }

  return (
    <PhotosClientView
      key={initialData.seed}
      galleryOrigin={galleryOrigin}
      initialError={initialError}
      initialPhotos={initialData.photos}
      initialCursor={initialData.nextCursor}
      initialSeed={initialData.seed}
      categories={CATEGORIES}
    />
  );
}
