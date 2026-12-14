import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminPhotoList from "@/components/AdminPhotoList";
import { db } from "@/lib/db";
import { Users, Image as ImageIcon, MessageSquare } from "lucide-react";
import AdminDashboardModals from "@/components/AdminDashboardModals";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.email) {
    redirect("/");
  }

  const dbUser = await db
    .selectFrom("User")
    .select(["role", "id", "name"])
    .where("email", "=", session.user.email)
    .executeTakeFirst();

  if (!dbUser || dbUser.role !== "ADMIN") {
    redirect("/");
  }

  const [photos, users, rawComments] = await Promise.all([
    db.selectFrom("Photo").selectAll().orderBy("createdAt", "desc").execute(),
    db.selectFrom("User").select(["id", "name", "email"]).orderBy("name", "asc").execute(),
    db
      .selectFrom("Comment")
      .leftJoin("User", "User.id", "Comment.userId")
      .select([
        "Comment.id",
        "Comment.body",
        "Comment.createdAt",
        "Comment.photoId",
        "Comment.userId",
        "User.name as userName",
      ])
      .orderBy("Comment.createdAt", "desc")
      .execute(),
  ]);

  const comments = rawComments.map((c) => ({
    id: c.id,
    body: c.body,
    createdAt: c.createdAt,
    photoId: c.photoId,
    userId: c.userId,
    user: c.userName ? { name: c.userName } : null,
  }));

  return (
    <main className="min-h-screen bg-(--bg) text-(--text) selection:bg-(--accent)/30 pt-14 pb-32 relative overflow-hidden flex flex-col items-center">
      
      {/* Center Container Wrapper */}
      <div className="w-full max-w-6xl mx-auto px-6 relative z-10 flex flex-col items-center">
        
        {/* Editorial Header Section */}
        <header className="w-full mb-16 flex flex-col items-center text-center">
          
          <p className="eyebrow">Admin · {dbUser.name || "Astrospectrum"}</p>
          <h1 className="display-title">Control <em>center</em></h1>
          <p className="text-(--text-dim)">Review photos, manage comments and oversee accounts.</p>

          {/* Metric Ticker Bar */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-8 py-3 px-6 rounded-2xl bg-(--surface) border border-(--border) backdrop-blur-2xl shadow-md">
            <div className="flex items-center gap-2 text-xs">
              <ImageIcon size={14} className="text-(--accent)" />
              <span className="text-(--text) font-mono">{photos.length}</span>
              <span className="text-(--text-muted) uppercase tracking-widest text-[10px] font-bold">Photos</span>
            </div>
            <div className="w-px h-3 bg-(--border)" />
            <div className="flex items-center gap-2 text-xs">
              <Users size={14} className="text-(--accent)" />
              <span className="text-(--text) font-mono">{users.length}</span>
              <span className="text-(--text-muted) uppercase tracking-widest text-[10px] font-bold">Users</span>
            </div>
            <div className="w-px h-3 bg-(--border)" />
            <div className="flex items-center gap-2 text-xs">
              <MessageSquare size={14} className="text-(--accent)" />
              <span className="text-(--text) font-mono">{comments.length}</span>
              <span className="text-(--text-muted) uppercase tracking-widest text-[10px] font-bold">Comments</span>
            </div>
          </div>
        </header>

        {/* Primary Bento Box: Manage Photos */}
        <section className="w-full mb-12">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-(--accent)/10 border border-(--accent)/30 text-(--accent)">
                <ImageIcon size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-(--text)">Visual Archives</h2>
                <p className="text-[11px] text-(--text-dim)">Upload, sequence, and moderate active gallery exhibits</p>
              </div>
            </div>
            <span className="text-xs font-mono text-(--text-dim) bg-(--surface-2) px-3 py-1 rounded-full border border-(--border)">
              {photos.length} Items Live
            </span>
          </div>

          <div className="w-full bg-(--surface) border border-(--border) rounded-[2.5rem] p-6 sm:p-10 backdrop-blur-3xl shadow-xl relative group">
           <AdminPhotoList initialPhotos={photos} />
          </div>
        </section>

        {/* Client Component for Interactive Paginated Modals (Users & Comments) */}
        <AdminDashboardModals 
          users={users}  
          comments={comments} 
          currentUserId={dbUser.id} 
        />

      </div>
    </main>
  );
}