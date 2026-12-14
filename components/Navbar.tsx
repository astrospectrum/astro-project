"use client";

import Link from "next/link";
import NavigationHint from "./NavigationHint";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ArrowUpRight, Menu, X, User as UserIcon, Edit3, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import UserSearchTrigger from "@/components/UserSearchTrigger";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/UserMenu";
import type { OurFileRouter } from "@/server/uploadthing";
import { updateUserProfile } from "@/lib/actions";

const UploadButton = dynamic(
  () =>
    import("@uploadthing/react").then((mod) =>
      mod.generateUploadButton<OurFileRouter>()
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-10 w-full animate-pulse rounded-xl bg-[var(--surface-3)]" />
    ),
  }
);

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  active: boolean;
}

const NavLink = ({ href, children, active }: NavLinkProps) => (
  <Link href={href} className="nav-link" aria-current={active ? "page" : undefined}>
    {children}
    <NavigationHint />
  </Link>
);

export default function Navbar() {
  const { data: session, status } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const router = useRouter();
  const pages = [
    { href: "/", label: "Home" },
    { href: "/photos", label: "Gallery" },
    { href: "/leaderboard", label: "Leaderboard" },
    ...(user ? [{ href: "/creator/photos", label: "Selected works" }] : []),
  ];
  
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [newImage, setNewImage] = useState(user?.image || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setNewName(user.name || "");
      setNewImage(user.image || "");
    }
  }, [user]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 15;
          setScrolled(prev => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { 
    setMobileMenuOpen(false); 
    setIsEditingProfile(false);
  }, [pathname]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id) return;
    setIsSaving(true);
    try {
      await updateUserProfile(user.id, { name: newName, image: newImage });
      setIsEditingProfile(false);
      router.refresh();
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <nav aria-label="Main" className={`masthead ${pathname === "/" && !scrolled && !mobileMenuOpen ? "overlay" : ""}`}>
        <div className="mast-inner">
          <Link href="/" className="logotype">
            <svg aria-hidden="true" viewBox="0 0 40 40" width="34" height="34">
              {Array.from({ length: 20 }, (_, i) => (
                <path key={i} transform={`rotate(${18*i} 20 20)`} d="M20 1V16" stroke="currentColor" strokeWidth="2.1" />
              ))}
            </svg>
            Astrospectrum
          </Link>
          <div className="nav-pages">
            {pages.map(({ href, label }) => (
              <NavLink key={href} href={href} active={pathname === href || pathname.startsWith(href + "/")}>
                {label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center">
            <UserSearchTrigger />
            <ThemeToggle />
            <div className="hidden lg:flex items-center ml-4">
              {user ? <UserMenu user={user} /> : <Link href="/login" className="sign-in">Sign in<NavigationHint /></Link>}
            </div>
            <button aria-expanded={mobileMenuOpen} aria-label="Toggle menu" className="nav-icon lg:hidden!"
              onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setIsEditingProfile(false); }}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -15, filter: "blur(8px)" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent className="fixed inset-0 top-[var(--nav-height)] z-40 flex flex-col bg-[var(--bg)]/98 backdrop-blur-3xl p-6 lg:hidden overflow-y-auto border-b border-[var(--border)] shadow-2xl"
          >
            <div className="flex flex-col pb-6 border-b border-[var(--border)] gap-4">
              {status === "loading" ? (
                <div className="h-12 w-32 animate-pulse rounded-xl bg-[var(--surface-3)]" />
              ) : user ? (
                isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="flex flex-col gap-4 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-[0.15em] text-[var(--accent)] font-bold">Edit Profile</span>
                      <button 
                        type="button" 
                        onClick={() => setIsEditingProfile(false)}
                        className="text-[var(--text-muted)] hover:text-[var(--text)] font-mono text-[10px] uppercase tracking-wider bg-[var(--surface-2)] px-3 py-1.5 rounded-full cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="relative h-20 w-20 rounded-full border-2 border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-center overflow-hidden shadow-inner">
                        <Image 
                          src={newImage || "/default-avatar.jpg"}
                          alt="Avatar preview" 
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover" 
                        />
                      </div>
                      <div className="w-full flex justify-center">
                        <UploadButton
                          endpoint="profileUploader"
                          appearance={{
                            button: "bg-[var(--accent)] text-[var(--bg)] font-mono text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-xl cursor-pointer hover:opacity-90 transition-all shadow-md w-full",
                            allowedContent: "hidden",
                            container: "w-full flex justify-center"
                          }}
                          content={{ button: "Change Photo" }}
                          onClientUploadComplete={(res) => {
                            if (res && res[0]) {
                              const finalUrl = res[0].serverData?.url || res[0].ufsUrl || res[0].url;
                              if (finalUrl) setNewImage(finalUrl);
                            }
                          }}
                          onUploadError={(err: Error) => alert("Upload failed: " + err.message)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Display Name</label>
                      <input 
                        type="text" 
                        value={newName} 
                        onChange={(e) => setNewName(e.target.value)} 
                        required 
                        className="bg-[var(--surface-2)] border border-[var(--border)] px-4 py-2.5 rounded-xl font-mono text-xs text-[var(--text)] outline-none focus:border-[var(--accent)] transition-colors"
                      />
                    </div>
                    
                    <button 
                      type="submit" 
                      disabled={isSaving}
                      className="w-full py-3 rounded-xl bg-[var(--text)] text-[var(--bg)] font-mono text-xs font-bold uppercase tracking-[0.15em] hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
                    >
                      {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-13 w-13 shrink-0 rounded-full bg-[var(--surface-2)] border-2 border-[var(--border)] flex items-center justify-center overflow-hidden text-[var(--text-dim)]">
                        {user.image ? (
                          <Image src={user.image} alt="" fill sizes="52px" unoptimized className="object-cover" />
                        ) : (
                          <UserIcon className="h-6 w-6" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text)] truncate uppercase tracking-widest">{user.name || "User"}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{user.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      <Link 
                        href={`/profile/${user.id}`}
                        className="flex items-center justify-center py-2.5 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-wider font-bold text-[var(--text)] hover:border-[var(--text)] transition-all text-center"
                      >
                        Profile
                      </Link>
                      <button 
                        onClick={() => setIsEditingProfile(true)}
                        className="flex items-center justify-center py-2.5 px-2 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 font-mono text-[10px] uppercase tracking-wider font-bold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-all cursor-pointer gap-1.5 text-center"
                      >
                        <Edit3 size={12} />
                        Edit
                      </button>
                      <button 
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex items-center justify-center py-2.5 px-2 rounded-xl bg-rose-500/10 border border-rose-500/30 font-mono text-[10px] uppercase tracking-wider font-bold text-rose-500 hover:bg-rose-500 hover:text-[var(--bg)] transition-all cursor-pointer text-center"
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <div className="flex flex-col gap-3.5 w-full">
                  <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-medium">Welcome to Astrospectrum</span>
                  <Link 
                    href="/login" onClick={() => setMobileMenuOpen(false)}
                    className="pill"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </div>

            <div className="mobile-pages">
              {pages.map(({ href, label }) => (
                <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}>
                  {label} <ArrowUpRight size={22} />
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {pathname !== "/" && <div className="nav-space" />}
    </>
  );
}