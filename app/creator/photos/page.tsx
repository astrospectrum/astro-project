import ScrollRail from "@/components/ScrollRail";
import { Suspense } from "react";
import PhotoGrid from "@/components/PhotoGrid";
import { photos } from "@/data/photos";

export default function PhotosPage() {

  return (
    <div className="archive reveal">
      <ScrollRail />
      <header className="page-heading">
        <div>
          <p className="eyebrow">Sardor Sunatullayev</p>
          <h1 className="display-title">Selected <em>works</em></h1>
        </div>
      </header>
      <div>
        <Suspense fallback={<PhotosLoadingSkeleton />}>
          <PhotoGrid initialPhotos={photos} />
        </Suspense>
      </div>
    </div>
  );
}

function PhotosLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div 
          key={n} 
          style={{ height: "320px" }}
          className="bg-(--surface-2) rounded-2xl border border-(--border) animate-pulse" 
        />
      ))}
    </div>
  );
}