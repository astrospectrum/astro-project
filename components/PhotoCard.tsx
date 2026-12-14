/* eslint-disable @next/next/no-img-element */
import React, { memo, ViewTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import type { PhotoItem } from "@/data/photos";

type PhotoCardProps = { photo: PhotoItem; index: number };

const PhotoCard = memo(function PhotoCard({ photo, index }: PhotoCardProps) {
  return (
    <Link href={`/creator/photos/${photo.id}`} className="print-card group">
      <div className="print-window">
        <ViewTransition name={`print-${photo.id}`} default="none" share="print">
          <Image src={photo.src} alt={photo.title} fill sizes="(min-width: 768px) 31vw, (min-width: 640px) 48vw, 95vw"
            loading={index < 3 ? "eager" : "lazy"} className="object-cover transition-transform group-hover:scale-105" />
        </ViewTransition>
      </div>
      <div className="print-caption">
        <span>{String(photo.id).padStart(2, "0")}</span>
        <h3>{photo.title}</h3>
        <span>{photo.category}</span>
      </div>
    </Link>
  );
});

export default PhotoCard;
