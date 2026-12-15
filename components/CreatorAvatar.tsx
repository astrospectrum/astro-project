"use client";

import Image from "next/image";
import { useState } from "react";

type CreatorAvatarProps = {
  image: string | null;
  name: string | null;
  className?: string;
};

export default function CreatorAvatar({
  image,
  name,
  className = "",
}: CreatorAvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <span className={`creator-avatar ${className}`} aria-hidden="true">
      {image && image !== failed ? (
        <Image
          src={image}
          fill
          unoptimized
          alt=""
          onError={() => setFailed(image)}
        />
      ) : (
        initials || "?"
      )}
    </span>
  );
}
