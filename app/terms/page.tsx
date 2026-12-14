import Link from "next/link";
import ScrollRail from "@/components/ScrollRail";

export const metadata = { title: "Terms of Use · Astrospectrum" };

export default function LegalPage() {
  return (
    <article className="legal reveal">
      <ScrollRail />
      <header>
        <p className="eyebrow">Astrospectrum</p>
        <h1 className="display-title">Terms of Use</h1>
        <p className="text-sm text-(--text-muted)">Updated <time dateTime="2026-12-14">14 December 2026</time></p>
      </header>
      <section>
        <h2>1. Using the gallery</h2>
        <p>These terms apply when you browse Astrospectrum, create an account or contribute to the gallery. You can browse public work without an account. Sign in to publish photographs and manage your profile.</p>
        <p>Use an account you control. Keep your sign-in codes private and contact us if you notice activity you do not recognize.</p>
      </section>
      <section>
        <h2>2. Publishing your work</h2>
        <p>You keep the rights you hold in your photographs and comments. Only submit work you own or have permission to share. Credit the photographer accurately and obtain any permissions needed from people shown in the image.</p>
        <p>By submitting work, you give Astrospectrum non-exclusive permission to store it, check it for moderation, create display sizes and show it with your credit on the site. This permission covers the service providers we use for those tasks.</p>
        <p>If you remove a post, we stop displaying it in the gallery. Copies may remain in caches or upload storage. See our <Link href="/privacy">Privacy Policy</Link> for how to request file removal.</p>
      </section>
      <section>
        <h2>3. Using someone else’s photograph</h2>
        <p>A public photograph or a download button does not give you a license to republish, sell, edit or use the work in advertising. Ask the rights holder first unless an existing license or applicable law permits your use. Keep author credits intact.</p>
      </section>
      <section>
        <h2>4. Respecting people and places</h2>
        <p>Do not post harassment, threats, spam, impersonation, sexually explicit material or private information about someone else without permission. Do not manipulate ratings, likes or follower counts, or interfere with other people’s accounts.</p>
        <p>Check each file for precise GPS coordinates before choosing it. Avoid revealing private addresses or sensitive locations.</p>
      </section>
      <section>
        <h2>5. Review and moderation</h2>
        <p>We use automated image checks and manual review. A photo may be held for review or rejected. We may remove posts or comments that violate these terms and restrict accounts involved in serious or repeated violations.</p>
        <p>If you believe a decision was a mistake, send us the post or profile link and explain what you would like us to reconsider.</p>
      </section>
      <section>
        <h2>6. Reporting a problem</h2>
        <p>Email <a href="mailto:sardor20091019@gmail.com">sardor20091019@gmail.com</a> with the relevant link and a description of the issue. For copyright reports, identify the original work, explain your relationship to the rights holder and include a way to reach you. For privacy concerns, tell us which information you want removed without repeating sensitive details.</p>
      </section>
    </article>
  );
}
