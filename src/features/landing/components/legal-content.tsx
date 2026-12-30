import Link from "next/link";
import { LegalPage, LegalSection, Support } from "./legal-page";

/*
 * The Terms, Privacy and Refunds pages. Plain-language drafts written from how
 * sayyesly actually works (itsnang/sayyesly#94), not legal advice: have them
 * checked before paid advertising. Keep the Privacy page in step with any new
 * service that touches personal data.
 */

export function TermsContent() {
  return (
    <LegalPage
      title="Terms"
      intro="sayyesly lets you send a date invite as one link and get the answer on Telegram. By logging in or using sayyesly, you agree to these terms."
    >
      <LegalSection title="Who we are">
        <p>sayyesly is a small service run from Cambodia. You can reach us at <Support />.</p>
      </LegalSection>

      <LegalSection title="Your account">
        <p>
          You log in with Telegram, so you need a Telegram account and must be old enough to have one where you live. You&apos;re
          responsible for what happens under your login.
        </p>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <p>Please don&apos;t use sayyesly to:</p>
        <ul>
          <li>harass, threaten, or pressure anyone, or keep inviting someone who has said no;</li>
          <li>send spam, scams, or anything illegal;</li>
          <li>upload photos or text you don&apos;t have the right to share;</li>
          <li>try to break, overload, or bypass the security of the service.</li>
        </ul>
        <p>We may remove invites or close accounts that do.</p>
      </LegalSection>

      <LegalSection title="What you add">
        <p>
          The questions, notes, photos, plans, and song links you add stay yours. You let us store and display them to the
          people you share your invite with. Anyone with an invite link can open it, so only share it with the person you mean.
        </p>
      </LegalSection>

      <LegalSection title="Paid themes">
        <p>
          Some themes cost a one-time price, shown in US dollars before you pay. You pay by KHQR through our payment provider,
          CutLuy. A theme unlocks once payment is confirmed and stays yours for every invite after that. See{" "}
          <Link href="/refunds" className="underline underline-offset-4">Refunds</Link> if something goes wrong.
        </p>
      </LegalSection>

      <LegalSection title="Songs">
        <p>
          A song is a YouTube link that plays in the background of your invite. The music belongs to its owners and is played by
          YouTube; it may not play on every phone, and YouTube can stop it at any time.
        </p>
      </LegalSection>

      <LegalSection title="No guarantees">
        <p>
          We do our best to keep sayyesly running, but it is provided as is. Telegram messages, payments, and songs depend on other
          services we don&apos;t control. As far as the law allows, we aren&apos;t responsible for losses from sayyesly being
          unavailable or an answer not arriving; our responsibility is limited to what you paid us.
        </p>
      </LegalSection>

      <LegalSection title="Changes and law">
        <p>
          We may update these terms; the date at the top shows the latest version, and using sayyesly after a change means you
          accept it. These terms are governed by the laws of the Kingdom of Cambodia.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

export function PrivacyContent() {
  return (
    <LegalPage
      title="Privacy"
      intro="What sayyesly stores about you, which services help run it, and how to delete your data. We keep as little as possible and never sell it."
    >
      <LegalSection title="If you make invites">
        <ul>
          <li>
            <b>From Telegram, when you log in:</b> your Telegram ID, name, username, and profile photo.
          </li>
          <li>
            <b>Your invites:</b> the question, the name you enter for them (only you see it), your note, photos, plan, times, and
            song link.
          </li>
          <li>
            <b>Telegram groups</b> you link to an invite: the group&apos;s ID and title, so the answer can be sent there.
          </li>
          <li>
            <b>Purchases:</b> which theme, the amount, and the payment status and time. We never see your bank details;
            KHQR payments happen in your banking app.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="If you receive an invite">
        <p>
          You don&apos;t need an account. When you answer, we store your response, the time you picked, and your optional note, and
          send them to the person who invited you on Telegram. We don&apos;t ask who you are.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and analytics">
        <ul>
          <li>One cookie keeps you logged in. Visitors who don&apos;t log in get none from us.</li>
          <li>
            We count visits and basic steps (like an invite being created or opened) with PostHog, anonymously: no cookies, no
            names or invite content, and invite links are stripped before anything is sent.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Services we use">
        <ul>
          <li><b>Telegram:</b> logging in, and delivering answers to you and your groups.</li>
          <li><b>Vercel:</b> hosts the website.</li>
          <li><b>Railway:</b> hosts our database, in Singapore.</li>
          <li><b>Cloudflare R2:</b> stores the photos you upload.</li>
          <li><b>CutLuy:</b> handles KHQR payments.</li>
          <li><b>PostHog (US):</b> anonymous usage counts, as above.</li>
          <li>
            <b>YouTube (Google):</b> an invite with a song loads YouTube&apos;s player when it opens, so YouTube sees that
            visit. It uses YouTube&apos;s privacy-enhanced mode, which sets no cookies until the song plays.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Retention and deletion">
        <p>
          Invites stay until you delete them from your dashboard; deleting one also deletes its answer and linked groups. Your
          account and purchases stay while you use sayyesly. To have your account and everything in it deleted, message <Support />{" "}
          and we&apos;ll do it within 30 days.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

export function RefundsContent() {
  return (
    <LegalPage
      title="Refunds"
      intro="Paid themes and bundles are one-time Bakong KHQR purchases. Here is when you can swap a theme or get a refund."
    >
      <LegalSection title="24-hour unopened swap or full KHQR refund">
        <p>
          Changed your mind before sharing? If you unlocked a paid theme or bundle and have not used it on an opened or
          shared invite yet, message <Support /> within 24 hours of paying for a free swap to another theme or a 100%
          KHQR refund.
        </p>
      </LegalSection>

      <LegalSection title="7-day refund for technical issues">
        <p>
          If something breaks (a paid theme or bundle didn&apos;t unlock, your song won&apos;t play properly, or a
          Telegram answer alert failed to arrive), message <Support /> within 7 days of paying with the time you paid
          and the theme or bundle name. We&apos;ll fix it right away or refund you in full via KHQR.
        </p>
      </LegalSection>

      <LegalSection title="If a QR code expired or a payment failed">
        <p>No money is taken. You can start a new KHQR code from the theme or bundle card.</p>
      </LegalSection>

      <LegalSection title="How to request a swap or refund">
        <p>
          Message <Support /> with your Telegram handle, the approximate time you paid, and the theme or bundle name.
          Approved refunds are sent back directly via Bakong KHQR.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
