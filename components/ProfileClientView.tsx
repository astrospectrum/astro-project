"use client";

import ScrollRail from "@/components/ScrollRail";
import ProfilePhotoStream from "@/components/ProfilePhotoStream";
import ProfileHeaderCard from "@/components/ProfileHeaderCard";

interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

interface Photo {
  id: string;
  url: string;
  title: string | null;
  location: string | null;
}

interface FollowUser {
  id: string;
  name: string | null;
  image: string | null;
  isFollowing: boolean;
}

interface ProfileClientViewProps {
  user: UserProfile;
  photos: Photo[];
  followers: FollowUser[];
  following: FollowUser[];
  currentUserId?: string;
  isSelf: boolean;
  viewerIsAdmin: boolean;
  userId: string;
  isFollowing: boolean;
  canDelete: boolean;
}

export default function ProfileClientView({
  user,
  photos,
  followers,
  following,
  currentUserId,
  isSelf,
  viewerIsAdmin,
  userId,
  isFollowing,
  canDelete,
}: ProfileClientViewProps) {
  return (
    <div>
      <ScrollRail />
      <div className="py-12 reveal">
        <div className="profile-sheet w-full mx-auto flex flex-col items-center gap-12">

          {/* Profile Card Header */}
          <ProfileHeaderCard
            user={{
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
            }}
            cover={photos[0]?.url}
            photosCount={photos.length}
            initialFollowers={followers}
            initialFollowing={following}
            currentUserId={currentUserId}
            isSelf={isSelf}
            viewerIsAdmin={viewerIsAdmin}
            userId={userId}
            isFollowingInitial={isFollowing}
          />

          {/* Images Stream Section */}
          <div className="w-full flex flex-col items-center gap-6">
            <div className="flex items-center justify-between w-full border-b border-[var(--border)] pb-4 px-2">
              <h2 className="eyebrow">
                Photographs
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-widest bg-[var(--surface)] border border-[var(--border)] px-3.5 py-1 rounded-full text-[var(--text-dim)] shadow-sm">
                {photos.length} {photos.length === 1 ? "image posted" : "images"}
              </span>
            </div>

            <div className="w-full pt-2">
              <ProfilePhotoStream photos={photos} canDelete={canDelete} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}