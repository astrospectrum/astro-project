import ScrollRail from "@/components/ScrollRail";
import Image from "next/image";
import Link from "next/link";


interface LeaderboardUser {
  id: string;
  name: string | null;
  image: string | null;
  _count: {
    followers: number;
  };
}

interface LeaderboardClientViewProps {
  topUsers: LeaderboardUser[];
}

export default function LeaderboardClientView({ topUsers }: LeaderboardClientViewProps) {
  return (
    <div className="archive reveal">
      <ScrollRail />
      <header className="page-heading">
        <div>
          <p className="eyebrow">Community</p>
          <h1 className="display-title">Creator rankings</h1>
        </div>
        <p>Photographers ranked by followers</p>
      </header>
      <div className="rank-layout">
        <figure className="rank-print">
          <Image fill src="/photos/p4.jpg" sizes="(max-width: 790px) 94vw, 35vw" alt="An aircraft passing overhead" />
        </figure>
        <div>
          <div className="rank-line rank-labels"><span>Rank</span><span>Photographer</span><span>Followers</span></div>
          {topUsers.length ? topUsers.map((user, i) => (
            <Link className="rank-line" href={`/profile/${user.id}`} key={user.id}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <Image src={user.image || "/default-avatar.jpg"} width={52} height={52} unoptimized alt="" />
                <span className="truncate">{user.name || "Photographer"}</span>
              </div>
              <span>{user._count.followers.toLocaleString()}</span>
            </Link>
          )) : (
            <div className="rank-empty">
              <h2>Rankings are unavailable.</h2>
              <Link href="/photos">Browse the gallery ↗</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
