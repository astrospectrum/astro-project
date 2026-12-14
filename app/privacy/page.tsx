import Link from "next/link";
import ScrollRail from "@/components/ScrollRail";

export const metadata = { title: "Privacy Policy · Astrospectrum" };

export default function LegalPage() {
  return (
    <article className="legal reveal">
      <ScrollRail />
      <header>
        <p className="eyebrow">Astrospectrum</p>
        <h1 className="display-title">Privacy Policy</h1>
        <p className="text-sm text-(--text-muted)">Updated <time dateTime="2026-12-14">14 December 2026</time></p>
      </header>
      <section>
        <h2>1. What visitors can see</h2>
        <p>Astrospectrum is a public photography gallery. Anyone can view published photographs, captions, author credits, comments and profiles. Your display name, profile image, followers and following list can be visible to others. People can also find your account by searching for your name or Telegram username.</p>
        <p>Visitors can save or share public images. Removing a photograph from the gallery cannot recall copies someone has already saved.</p>
      </section>
      <section>
        <h2>2. What happens when you select a photo</h2>
        <p><strong>Choosing a file starts the upload before you submit the form.</strong> Your browser reads embedded camera settings and GPS coordinates. If it finds coordinates, it sends them to OpenStreetMap’s Nominatim service to look up a place name.</p>
        <p>UploadThing stores the file. Sightengine can receive the image URL to check for nudity. A submission may be approved, rejected or held for review.</p>
        <p>The public gallery can include your title, category, camera settings, location and precise coordinates. The file itself may also contain this information. To keep a location private, remove GPS tags from the file before selecting it.</p>
      </section>
      <section>
        <h2>3. Accounts and sign-in</h2>
        <p>We use account details to sign you in, credit your photographs and connect your activity to your profile. Depending on how you sign in, we may receive your email address, name, profile picture, Telegram ID and username.</p>
        <p>For email sign-in, we use Cloudflare Turnstile to check for automated requests and an email provider to deliver a one-time code. We record the request IP address and email to limit repeated attempts. Codes expire after two minutes.</p>
      </section>
      <section>
        <h2>4. Activity and browser storage</h2>
        <p>We store comments, likes, ratings and follows to display conversations, counts and creator rankings. Session cookies keep you signed in. A guest cookie can identify likes and ratings from the same browser for up to one year.</p>
        <p>Your browser stores favorites, theme, gallery layout and age confirmation locally. Clearing site data resets these preferences and may sign you out. We use DataFast to measure visits and see which pages people use.</p>
      </section>
      <section>
        <h2>5. Retention and removal</h2>
        <p>We retain account records, photographs and interactions while they are part of the service. Expired sign-in codes are cleared during later sign-in requests. Removing a gallery entry does not guarantee that the original file has been erased from upload storage.</p>
        <p>You can delete your own posts from your profile. If you selected a file without publishing it, or need the stored original removed, contact us with the upload link or approximate upload time.</p>
      </section>
      <section>
        <h2>6. Your choices</h2>
        <p>To request access, a correction or deletion of your information, email <a href="mailto:sardor20091019@gmail.com">sardor20091019@gmail.com</a> from the address connected to your account, or include your profile link. We may ask for information to verify the request. Please never send a sign-in code.</p>
        <p>Our <Link href="/terms">Terms of Use</Link> explain how we handle publishing permissions and reports about photographs.</p>
      </section>
    </article>
  );
}
