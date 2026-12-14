import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const socials = [
  ["LinkedIn", "https://linkedin.com/in/astrospectrum"],
  ["Telegram", "https://t.me/astro_spectrum"],
  ["Instagram", "https://instagram.com/astro_spectrum"],
];

export default function Footer() {
  return (
    <footer className="colophon">
      <div className="credits">
        <div>
          <Link href="/" className="footer-name">Astrospectrum</Link>
          <p>Photography by Sardor Sunatullayev</p>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <a href="mailto:astrospectrum@astrospectrum.uz">astrospectrum@astrospectrum.uz</a>
          <a href="tel:+998909911112">+998 (99) 099-11-12</a>
        </div>
        <div>
          <p className="eyebrow">Elsewhere</p>
          {socials.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer">
              {label} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </div>
      <div className="fine-print">
        <span>© {new Date().getFullYear()} Astrospectrum</span>
        <Link href="/privacy">Privacy policy (draft)</Link>
        <Link href="/terms">Terms of use (draft)</Link>
      </div>
    </footer>
  );
}
