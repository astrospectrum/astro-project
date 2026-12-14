/* eslint-disable @typescript-eslint/ban-ts-comment */
import type { Metadata } from "next";

import { Toaster } from "sonner";
import Script from "next/script";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin.css";
import "./globals.css";
import "./motion.css";
import "./viewer.css";
import AuthProvider from "@/components/AuthProvider";
import ThemeProvider from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DesktopEffects, { PageStage } from "@/components/DesktopEffects";
import GoogleOneTap from "@/components/GoogleOneTap";

export const metadata: Metadata = {
  title: "ASTROSPECTRUM | Photography by Sardor Sunatullayev",
  description: "A cinematic photography gallery exploring light, color, and the world through a lens.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
        <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" />
        <Script
          src="https://datafa.st/js/script.js"
          data-website-id="dfid_zTzCj4xRhDdAFC9uX2856"
          data-domain="astrospectrum.uz"
          strategy="lazyOnload"
        />

        <ThemeProvider>
          <AuthProvider>
            <GoogleOneTap />
            <DesktopEffects>
              <Navbar />
              <PageStage>{children}</PageStage>
              <Footer />
              <Toaster position="bottom-right" theme="system" />
            </DesktopEffects>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}