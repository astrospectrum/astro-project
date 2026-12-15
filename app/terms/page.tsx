import Link from "next/link";
import ScrollRail from "@/components/ScrollRail";

export const metadata = {
  title: "Terms of Use · Astrospectrum",
  description:
    "The rules for publishing, sharing and using photographs on Astrospectrum, and how to report a problem.",
};

export default function TermsPage() {
  return (
    <article className="legal reveal">
      <ScrollRail />
      <header>
        <h1 className="display-title">Terms of Use</h1>
        <p className="text-sm text-(--text-muted)">
          Updated <time dateTime="2026-12-15">15 December 2026</time>
        </p>
        <nav aria-label="On this page" className="contents">
          <a href="#section-1"><span>01</span>Using Astrospectrum</a>
          <a href="#section-2"><span>02</span>Your work and your rights</a>
          <a href="#section-3"><span>03</span>Using other people’s photos</a>
          <a href="#section-4"><span>04</span>Community rules</a>
          <a href="#section-5"><span>05</span>Moderation and appeals</a>
          <a href="#section-6"><span>06</span>Reporting a problem</a>
        </nav>
      </header>

      <section id="section-1">
        <h2><span>01</span>Using Astrospectrum</h2>
        <p>
          These terms apply when you browse, publish or interact with others
          on Astrospectrum. You can view the public gallery without an account.
          Sign in to submit photographs and manage your profile.
        </p>
        <p>
          Use an account you control. Keep your sign-in codes private. If you
          see a post or other activity on your account that you don’t recognize,
          contact us using the details below.
        </p>
      </section>

      <section id="section-2">
        <h2><span>02</span>Your work and your rights</h2>
        <p>
          You keep the rights you hold in your photographs and comments.
          Only submit work you own or have permission to publish here. Credit
          the photographer accurately and obtain any necessary permission
          from the people in the photograph.
        </p>
        <p>
          When you submit work, you give Astrospectrum non-exclusive permission
          to store it, review it, resize it for different screens and display
          it with your credit on the site. This permission extends to the
          service providers that perform those tasks for us. You can still
          publish or license your own work elsewhere.
        </p>
        <p>
          When you delete a post, we remove it from the gallery. Copies may
          remain in caches or file storage. Our{" "}
          <Link href="/privacy#section-5">Privacy Policy</Link> explains how
          to request removal of the stored file.
        </p>
      </section>

      <section id="section-3">
        <h2><span>03</span>Using other people’s photos</h2>
        <p>
          You can share a link to a public photo. A download button lets you
          save a copy, but it gives you no additional rights to the image.
        </p>
        <p>
          Before reposting, editing, selling or using a photo in advertising,
          ask the rights holder for permission unless a license or applicable
          law already allows your use. Keep the photographer’s credit intact.
        </p>
      </section>

      <section id="section-4">
        <h2><span>04</span>Community rules</h2>
        <p>
          Keep comments respectful. Do not harass or threaten anyone, impersonate
          another person, post spam or publish sexually explicit material.
          Do not interfere with accounts or manipulate likes, ratings or
          follower counts.
        </p>
        <p>
          Respect the privacy of people in your photographs. Do not share
          someone’s private information without permission. Check the image
          and its GPS tags for home addresses or sensitive locations before
          choosing a file. The upload process starts as soon as you select it.
        </p>
      </section>

      <section id="section-5">
        <h2><span>05</span>Moderation and appeals</h2>
        <p>
          We use automated checks and manual review to assess submissions.
          We may publish a photo, hold it for review or reject it. We may also
          remove posts or comments that break these rules and restrict accounts
          for serious or repeated violations.
        </p>
        <p>
          If you think we made a mistake, email us with a link to the post or
          profile and explain what we should reconsider. If the post is no
          longer available, include its title and the approximate date you
          submitted it.
        </p>
      </section>

      <section id="section-6">
        <h2><span>06</span>Reporting a problem</h2>
        <p>
          Email <a href="mailto:sardor20091019@gmail.com">sardor20091019@gmail.com</a>{" "}
          with a link to the photo, comment or profile and a short description
          of the problem.
        </p>
        <p>
          <strong>For copyright reports,</strong> identify the original work,
          explain whether you own the rights or represent the rights holder,
          and tell us how to reach you.
        </p>
        <p>
          <strong>For privacy concerns,</strong> point out where the information
          appears and what you want removed. Avoid repeating sensitive details
          in your email.
        </p>
      </section>
    </article>
  );
}
