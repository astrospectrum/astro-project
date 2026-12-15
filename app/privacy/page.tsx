import Link from "next/link";
import ScrollRail from "@/components/ScrollRail";

export const metadata = {
  title: "Privacy Policy · Astrospectrum",
  description:
    "What Astrospectrum collects, what others can see, and how to manage your photographs and personal information.",
};

export default function PrivacyPage() {
  return (
    <article className="legal reveal">
      <ScrollRail />
      <header>
        <h1 className="display-title">Privacy Policy</h1>
        <p className="text-sm text-(--text-muted)">
          Updated <time dateTime="2026-12-15">15 December 2026</time>
        </p>
        <nav aria-label="On this page" className="contents">
          <a href="#section-1"><span>01</span>Your public profile</a>
          <a href="#section-2"><span>02</span>Photos and location data</a>
          <a href="#section-3"><span>03</span>Account information</a>
          <a href="#section-4"><span>04</span>Activity, cookies and analytics</a>
          <a href="#section-5"><span>05</span>Storage and deletion</a>
          <a href="#section-6"><span>06</span>Privacy requests</a>
        </nav>
      </header>

      <section id="section-1">
        <h2><span>01</span>Your public profile</h2>
        <p>
          Anyone can browse Astrospectrum without signing in. Your published
          photographs, captions, credits and comments are public. Visitors can
          also see your display name, profile picture, followers and the
          accounts you follow.
        </p>
        <p>
          People can find your profile by searching for your name or Telegram
          username. Your sign-in email is visible on your profile to you and
          site administrators.
        </p>
      </section>

      <section id="section-2">
        <h2><span>02</span>Photos and location data</h2>
        <p>
          <strong>Choosing a photo starts the upload process, even if you never submit the form.</strong>{" "}
          To keep a location private, remove GPS tags from the file before
          selecting it. Changing the place name in the form leaves the original
          file unchanged.
        </p>
        <p>
          Your browser reads camera settings and GPS coordinates embedded in
          the photo. If it finds coordinates, it sends them to OpenStreetMap’s
          Nominatim service to look up a place name.
        </p>
        <p>
          UploadThing stores the file. We send the image link to Sightengine
          to check for nudity. If we publish the photo, its title, category,
          camera settings, place name and exact coordinates may be visible to
          visitors. Anyone who downloads the file may also see its embedded data.
        </p>
      </section>

      <section id="section-3">
        <h2><span>03</span>Account information</h2>
        <p>
          You can sign in with email, Google or Telegram. Depending on your
          choice, we receive your email address, name, profile picture,
          Telegram ID or Telegram username. We use these details to identify
          your account, credit your work and connect your activity to your profile.
        </p>
        <p>
          When you request an email code, Cloudflare Turnstile checks for
          automated requests and our email provider delivers the code. We
          record your email address and IP address to limit repeated attempts.
          Each code expires after two minutes. We clear expired code records
          when we process later requests.
        </p>
      </section>

      <section id="section-4">
        <h2><span>04</span>Activity, cookies and analytics</h2>
        <p>
          We store comments, likes, ratings and follows to show discussions,
          calculate scores and rank photographers by follower count. If you
          like or rate a photo while signed out, a cookie lets us recognize
          the same browser for up to one year.
        </p>
        <p>
          Session cookies keep you signed in. Your browser stores your saved
          photos list, theme, gallery layout and age confirmation. Clearing
          site data removes these local choices and may sign you out.
        </p>
        <p>
          We use DataFast to count visits and see which pages people view.
        </p>
      </section>

      <section id="section-5">
        <h2><span>05</span>Storage and deletion</h2>
        <p>
          We keep account details, posts and interactions to maintain your
          profile and the gallery. You can delete a post from your profile.
          This removes the gallery entry, but the original file may remain
          with UploadThing. Copies that visitors have already saved are
          outside our control.
        </p>
        <p>
          You can request removal of the stored file even if you closed the
          form without publishing. Send us the file link if you have it, or
          tell us approximately when you selected the photo.
        </p>
      </section>

      <section id="section-6">
        <h2><span>06</span>Privacy requests</h2>
        <p>
          To request a copy, correction or deletion of your information, email{" "}
          <a href="mailto:sardor20091019@gmail.com">sardor20091019@gmail.com</a>.
          Use the email linked to your account or include your profile link.
          Tell us what you want us to find or change.
        </p>
        <p>
          We may ask you to verify that the account or file belongs to you.
          Never send a sign-in code. If someone else posted a photo that
          reveals your personal information, follow the reporting steps in
          our <Link href="/terms#section-6">Terms of Use</Link>.
        </p>
      </section>
    </article>
  );
}
