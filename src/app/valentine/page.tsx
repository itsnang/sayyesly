import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Heart, Sparkle } from "@/components/shared/doodles";
import { InkButton, Tape, Wordmark } from "@/components/shared/studio";
import { cx } from "@/components/shared/ui";
import { landingThemePrices } from "@/features/landing/server/theme-prices";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { BundleId, listActiveBundles, type BundleDefinition } from "@/lib/bundles";
import { formatUsd, priceLabel, type ThemePrice } from "@/lib/format";
import { DICTIONARY, Locale, LocaleSwitch, LocaleToggle } from "@/lib/i18n";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_TITLE, SITE_URL } from "@/lib/site";

const VALENTINE_TITLE = "Will You Be My Valentine? · Interactive Valentine Invite Link";
const VALENTINE_DESCRIPTION =
  "Ask someone to be your Valentine with one interactive link: a wax-sealed Love Notes letter, your date plan, a song and a time to pick. No account for them; their answer lands on Telegram.";

export const metadata: Metadata = {
  title: VALENTINE_TITLE,
  description: VALENTINE_DESCRIPTION,
  keywords: [
    "will you be my valentine link",
    "ask someone to be my valentine",
    "valentine invite link",
    "interactive valentine card",
    "valentine date invitation",
    "love notes valentine",
    "sayyesly",
  ],
  alternates: { canonical: "/valentine" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/valentine", title: `${VALENTINE_TITLE} · ${SITE_TITLE}`, description: VALENTINE_DESCRIPTION },
  twitter: { ...BASE_TWITTER, title: `${VALENTINE_TITLE} · ${SITE_TITLE}`, description: VALENTINE_DESCRIPTION },
};

const HONEST_SINGLE_FALLBACK: ThemePrice = { priceCents: 99, regularPriceCents: null };
const DEMO_LINK = "font-mono text-[12px] text-[#5e151d] underline decoration-[#5e151d]/35 underline-offset-4 transition hover:decoration-[#5e151d]";
const TAPE_TONE = "border border-[#231b17]/8 bg-[#eadbc1]/75";

const TOC_STEPS = {
  [Locale.En]: [
    {
      number: "01",
      title: "Pick the Valentine preset",
      folio: "READY IN 10S",
      body: 'Start with "Will you be my valentine?" already written, tune the wording, add their name, and choose Love Notes or any Theme.',
    },
    {
      number: "02",
      title: "Add your plan and a song",
      folio: "PLAN + VINYL",
      body: "Drop in a dinner spot or a multi-stop day, up to three photos, and a YouTube track that starts when they break the seal.",
    },
    {
      number: "03",
      title: "Send one link anywhere",
      folio: "TELEGRAM PING",
      body: "Text it on Telegram, Instagram, or iMessage. They answer in the browser with no account, and their answer lands in your Telegram.",
    },
  ],
  [Locale.Km]: [
    {
      number: "01",
      title: "រើសគំរូថ្ងៃវ៉ាឡិនថាញ",
      folio: "រួចរាល់ក្នុង ១០ វិនាទី",
      body: "ចាប់ផ្ដើមជាមួយសំណួរថ្ងៃវ៉ាឡិនថាញស្រាប់ កែពាក្យតាមចិត្ត បន្ថែមឈ្មោះគេ ហើយជ្រើស Love Notes ឬរចនាប័ទ្មណាមួយ។",
    },
    {
      number: "02",
      title: "បន្ថែមគម្រោង និងចម្រៀង",
      folio: "គម្រោង + ចម្រៀង",
      body: "ដាក់ទីតាំងញ៉ាំអាហារ ឬដំណើរណាត់ជួបច្រើនកន្លែង រូបភាពដល់ទៅ ៣ សន្លឹក និងចម្រៀង YouTube ដែលលេងពេលគេបើកសំបុត្រ។",
    },
    {
      number: "03",
      title: "ផ្ញើតំណភ្ជាប់តែមួយ",
      folio: "ដំណឹងតាម TELEGRAM",
      body: "ផ្ញើតាម Telegram, Instagram ឬសារ។ គេឆ្លើយក្នុងកម្មវិធីបើកអ៊ីនធឺណិតដោយមិនបាច់មានគណនី ហើយចម្លើយលោតចូល Telegram អ្នកភ្លាម។",
    },
  ],
} as const;

function buildValentineFaq(loveNotesPrice: ThemePrice, locale: Locale) {
  const singleLabel = priceLabel(loveNotesPrice.priceCents);
  if (locale === Locale.Km) {
    return [
      {
        q: "តើតំណភ្ជាប់បបួលថ្ងៃវ៉ាឡិនថាញដំណើរការយ៉ាងដូចម្ដេច?",
        a: "អ្នកបង្កើតលិខិតអញ្ជើញក្នុងពេលប្រហែល ១ នាទី ហើយទទួលបានតំណភ្ជាប់តែមួយ។ ពេលគេបើក គេនឹងបកត្រាក្រមួន ស្តាប់ចម្រៀង អានគម្រោងណាត់ជួប ហើយចុចព្រមជាមួយម៉ោងដែលសមស្រប។",
      },
      {
        q: "តើគេត្រូវបង្កើតគណនី ឬទាញយកកម្មវិធីទេ?",
        a: "មិនបាច់ទេ។ គេបើកតំណភ្ជាប់លើទូរស័ព្ទភ្លាមៗដោយគ្មានការចុះឈ្មោះឡើយ។ មានតែអ្នកបង្កើតទេដែលចូលតាម Telegram ដើម្បីទទួលចម្លើយភ្លាមៗ។",
      },
      {
        q: "តើរចនាប័ទ្មថ្ងៃវ៉ាឡិនថាញមានតម្លៃប៉ុន្មាន?",
        a: `Love Notes និង Valentine Kitten មានតម្លៃត្រឹម ${singleLabel} (~៤,០០០ រៀល) បង់តែម្ដងតាម Bakong KHQR គ្មានការកាត់ប្រាក់ប្រចាំខែ ឬអាចសន្សំជាមួយឈុត Bundle។ រចនាប័ទ្ម Kitten Soft ឥតគិតថ្លៃជារៀងរហូត។`,
      },
      {
        q: "តើអាចរៀបគម្រោងណាត់ជួបច្រើនកន្លែងពេញមួយថ្ងៃបានទេ?",
        a: "បាន។ ជ្រើសរើសរចនាប័ទ្ម Binder ដើម្បីរៀបជំពូកសម្រាប់កាហ្វេ ដើរលេងពេលល្ងាច និងអាហារពេលល្ងាច ឬរើស Love Notes សម្រាប់កន្លែងពិសេសមួយ។",
      },
      {
        q: "តើមានការធានាសងប្រាក់វិញទេ?",
        a: "មានតាមការធានាគ្មានហានិភ័យ៖ ប្ដូររចនាប័ទ្មឥតគិតថ្លៃ ឬសងប្រាក់ KHQR ១០០% ក្នុង ២៤ ម៉ោងបើមិនទាន់បើកប្រើ ឬសងពេញក្នុង ៧ ថ្ងៃបើមានបញ្ហាបច្ចេកទេស។",
      },
    ] as const;
  }

  return [
    {
      q: 'How does a "Will you be my Valentine" link work?',
      a: "You build a short interactive invite in about a minute and get a single link. When they open it, they break the wax seal, hear your song, read your Valentine's Day plan, and tap yes with a time that works for them.",
    },
    {
      q: "Do they need an account or an app to open it?",
      a: "No. Your Valentine opens the link straight in their phone browser with no sign-up and no app download. Only you log in with Telegram so sayyesly can message you the moment they answer.",
    },
    {
      q: "How much do the Valentine Themes cost?",
      a: `Love Notes and Valentine Kitten are an honest ${singleLabel} (~4,000 KHR) each as a one-time Bakong KHQR unlock with no subscription — or save with the $1.49 Valentine's Trio (Feb 1–14) or $2.49 All-Themes Pass. Kitten Soft is always free if you want to ask for $0.`,
    },
    {
      q: "Can I plan a full Valentine's Day with multiple stops?",
      a: "Yes. Pick the Valentine's Chapters preset with the Binder Theme to lay out coffee, a sunset walk, and dinner as tabbed chapters, or keep it simple with one candlelit spot in Love Notes.",
    },
    {
      q: "What if something glitches or I change my mind?",
      a: "Every Paid Theme and Bundle includes our No-Risk Date Guarantee: within 24 hours unopened, ask for a free Theme swap or 100% KHQR refund. If an unlock, song, or Telegram ping glitches within 7 days, message @itsamnang for a full refund.",
    },
  ] as const;
}

function CircledFourteen() {
  return (
    <div className="relative mx-auto flex h-12 w-16 items-center justify-center">
      <span className="font-display text-[34px] leading-none tracking-[-0.03em] text-[#231b17]">14</span>
      <svg viewBox="0 0 74 58" fill="none" aria-hidden="true" className="pointer-events-none absolute -inset-1 size-[calc(100%+8px)] -rotate-[4deg] text-[#a31d2c]">
        <path
          d="M37.5 14.2C32.4 5.8 18.2 4.6 11.4 12.1C4.8 19.4 7.6 33.2 19.6 42.4C26.2 47.4 33.4 51.3 37.9 53.6C43.1 50.6 51.4 45.7 57.6 39.2C66.8 29.5 68.1 15.8 60.4 9.7C52.8 3.7 41.9 7.8 36.8 15.8C36.2 16.7 37.2 17.6 38.4 16.9"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function CompanionPrint({
  plate,
  name,
  src,
  alt,
  imagePosition,
  priceNode,
  note,
  id,
  useThemeLabel,
  demoLabel,
  isKhmer,
  className,
  tapeClassName,
}: {
  plate: string;
  name: string;
  src: string;
  alt: string;
  imagePosition: string;
  priceNode: ReactNode;
  note: string;
  id: string;
  useThemeLabel: string;
  demoLabel: string;
  isKhmer: boolean;
  className: string;
  tapeClassName: string;
}) {
  return (
    <article className={`relative border border-[#231b17]/16 bg-[#fffdf9] p-3.5 pb-4 shadow-[0_18px_34px_-24px_rgba(35,27,23,0.36)] transition-transform duration-300 hover:rotate-0 ${className}`}>
      <Tape className={`h-5 w-16 ${TAPE_TONE} ${tapeClassName}`} />
      <Link href={`/demo?theme=${id}`} className="group relative block aspect-[4/5] overflow-hidden bg-[#f2e8df]">
        <Image src={src} alt={alt} fill sizes="(max-width: 640px) 88vw, (max-width: 1024px) 42vw, 260px" className={`object-cover ${imagePosition} transition-transform duration-300 group-hover:scale-[1.03]`} />
      </Link>
      <div className="mt-3 flex items-baseline justify-between gap-2 font-mono text-[11px]">
        <span className="tracking-[0.14em] text-[#6b5d56] uppercase">{plate}</span>
        <span className="font-semibold text-[#5e151d]">{priceNode}</span>
      </div>
      <h3 className="mt-1.5 font-display text-[22px] leading-tight text-[#231b17]">{name}</h3>
      <p className="mt-1 text-[13.5px] leading-snug text-[#6b5d56]">{note}</p>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#231b17]/10 pt-3">
        <Link href={`/dashboard/invites/new?theme=${id}`} className="inline-flex items-center justify-center rounded-[4px] border border-[#231b17] px-3 py-1.5 text-[12.5px] font-medium text-[#231b17] transition hover:bg-[#231b17] hover:text-[#f8f2ec]">
          {useThemeLabel}
        </Link>
        <Link href={`/demo?theme=${id}`} className={cx(DEMO_LINK, isKhmer && "font-[family-name:var(--font-khmer)]")}>
          {demoLabel}
        </Link>
      </div>
    </article>
  );
}

function ValentineView({
  locale,
  loveNotesPrice,
  valentineKittenPrice,
  envelopePrice,
  binderPrice,
  activeBundles,
}: {
  locale: Locale;
  loveNotesPrice: ThemePrice;
  valentineKittenPrice: ThemePrice;
  envelopePrice: ThemePrice | undefined;
  binderPrice: ThemePrice | undefined;
  activeBundles: readonly BundleDefinition[];
}) {
  const isKhmer = locale === Locale.Km;
  const t = DICTIONARY[locale];
  const steps = TOC_STEPS[locale];
  const faq = buildValentineFaq(loveNotesPrice, locale);

  const eyebrowClass = isKhmer
    ? "font-[family-name:var(--font-khmer)] text-[12px] font-semibold tracking-normal text-[#5e151d]"
    : "font-mono text-[11px] tracking-[0.2em] text-[#5e151d] uppercase";

  return (
    <div className={cx("studio w-full overflow-x-clip bg-[#f8f2ec] text-[#231b17]", isKhmer && "font-[family-name:var(--font-khmer)]")}>
      <header className="sticky top-0 z-40 border-b border-[#231b17]/12 bg-[#f8f2ec]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 text-[14px] sm:gap-4 sm:px-8">
          <Link href="/" aria-label={t.nav.homeAria} className="shrink-0">
            <Wordmark className="h-7 w-auto sm:h-9" />
          </Link>
          <nav aria-label="Valentine navigation" className="hidden items-center gap-7 text-[#6b5d56] md:flex">
            <a href="#themes" className="transition hover:text-[#231b17]">{t.nav.themes}</a>
            <a href="#bundles" className="transition hover:text-[#231b17]">{t.nav.pricing}</a>
            <a href="#how" className="transition hover:text-[#231b17]">{t.nav.howItGoes}</a>
            <a href="#faq" className="transition hover:text-[#231b17]">{t.nav.faq}</a>
          </nav>
          <div className="flex items-center gap-2 whitespace-nowrap sm:gap-3.5">
            <LocaleToggle size="compact" />
            <Link
              href="/dashboard/invites/new?theme=love-notes"
              {...trackClick("make_invite_clicked", { location: CtaLocation.Nav })}
              className="rounded-[5px] border-[1.5px] border-[#5e151d] bg-[#5e151d] px-3 py-1.5 text-[12.5px] font-medium text-[#f8f2ec] transition hover:bg-[#460f16] sm:px-4 sm:text-[13.5px]"
            >
              {t.valentine.navCta}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Editorial Poster Hero */}
        <section className="mx-auto max-w-6xl border-b border-[#231b17]/15 px-5 pt-10 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
            <div>
              <div className={cx("flex items-center gap-3", eyebrowClass)}>
                <span>{t.valentine.eyebrow}</span>
                <span aria-hidden="true" className="h-px w-10 bg-[#5e151d]/40" />
              </div>

              <h1
                className={cx(
                  "mt-5 text-balance text-[#231b17]",
                  isKhmer
                    ? "font-[family-name:var(--font-khmer)] text-[clamp(30px,5.2vw,52px)] leading-[1.24] font-bold"
                    : "font-display text-[clamp(38px,6vw,64px)] leading-[1.02] tracking-[-0.025em]",
                )}
              >
                {t.valentine.headlineBefore}
                <em className={cx("pr-1 text-[#5e151d]", isKhmer ? "not-italic" : "font-serif italic")}>
                  {t.valentine.headlineEm}
                </em>
                {t.valentine.headlineAfter}
              </h1>

              <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.6] text-pretty text-[#6b5d56] sm:text-[17px]">
                {t.valentine.lead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <InkButton
                  href="/dashboard/invites/new?theme=love-notes"
                  {...trackClick("make_invite_clicked", { location: CtaLocation.Hero })}
                  className="border-[#231b17] bg-[#231b17] text-[#f8f2ec] hover:shadow-[3px_3px_0_#5e151d]"
                >
                  {t.valentine.primaryCta} <Heart className="size-3.5 text-[#eaa0aa]" strokeWidth={2.3} />
                </InkButton>
                <Link
                  href="/demo?theme=love-notes"
                  className={cx(
                    "group inline-flex items-center gap-1.5 py-2 text-[13px] text-[#5e151d] underline decoration-[#5e151d]/35 underline-offset-4 transition hover:decoration-[#5e151d]",
                    isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono",
                  )}
                >
                  {t.valentine.secondaryCta} <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
              </div>

              <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#231b17]/12 pt-4 font-mono text-[11.5px] text-[#6b5d56]">
                <span className="whitespace-nowrap">Kitten Soft {t.pricing.free}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  Love Notes &amp; Valentine Kitten{" "}
                  <span className="font-semibold text-[#5e151d]">
                    {priceLabel(loveNotesPrice.priceCents)} ({t.pricing.approxKhrSingle})
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{t.pricing.oneTimeNoSub}</span>
              </p>
            </div>

            {/* Hand-assembled physical stationery collage */}
            <div className="relative mx-auto w-full max-w-[390px] px-3 pt-6 pb-10 sm:px-5 sm:pt-7 sm:pb-12">
              <Sparkle aria-hidden="true" className="pointer-events-none absolute top-0 left-3 size-5 text-[#5e151d]/40" />
              <Heart aria-hidden="true" className="pointer-events-none absolute right-2 bottom-4 size-4 rotate-12 text-[#5e151d]/35" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-9 bottom-12 rotate-[3.5deg] border border-[#5e151d]/18 bg-[#efe3d7]" />

              <Link href="/demo?theme=love-notes" className="group relative block -rotate-[2deg] border border-[#231b17]/20 bg-[#fffdf9] p-3 pb-4 shadow-[0_24px_48px_-26px_rgba(35,27,23,0.45)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0">
                <Tape className={`-top-3.5 left-1/2 -translate-x-1/2 -rotate-[2deg] ${TAPE_TONE}`} />
                <span className="relative block aspect-[4/5] overflow-hidden bg-[#f2e5e2]">
                  <Image src="/themes/love-notes.png" alt={t.themesBoard.cards.loveNotes.alt} fill preload sizes="(max-width: 640px) 84vw, 350px" className="object-cover object-top" />
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-2 px-0.5 font-mono text-[11px] tracking-[0.08em] uppercase">
                  <span className="text-[#231b17]">fig. 01 · love notes</span>
                  <span className="text-[#5e151d] group-hover:underline">{t.valentine.demoLink}</span>
                </span>
              </Link>

              {/* Overlapping mini February 14 tear-off calendar stub */}
              <div aria-hidden="true" className="pointer-events-none absolute bottom-1 left-0 z-10 w-[112px] -rotate-[6deg] border border-[#231b17]/24 bg-[#fffdf9] shadow-[0_14px_26px_-14px_rgba(35,27,23,0.45)] sm:-left-3 sm:w-[122px]">
                <div className="flex items-center justify-between bg-[#5e151d] px-2.5 py-1.5 text-[#f8f2ec]">
                  <span className="size-1.5 rounded-full bg-[#f8f2ec]/70" />
                  <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase">feb · 14</span>
                  <span className="size-1.5 rounded-full bg-[#f8f2ec]/70" />
                </div>
                <div className="border-b border-dashed border-[#231b17]/25" />
                <div className="px-2 pt-2.5 pb-2 text-center">
                  <CircledFourteen />
                  <p className="mt-0.5 font-hand text-[14px] leading-none text-[#5e151d]">be my valentine</p>
                </div>
              </div>

              {/* Honest rubber-stamped price tag — zero fake $1.99 */}
              <div className="pointer-events-none absolute top-2 right-0 z-10 rotate-[7deg] border-[1.5px] border-dashed border-[#961c2a] bg-[#fffaf6]/95 px-2.5 py-1.5 text-center text-[#961c2a] ring-1 ring-[#961c2a]/25 ring-inset shadow-[0_10px_20px_-12px_rgba(94,21,29,0.42)] sm:-right-2">
                <p className="font-mono text-[13px] leading-tight font-bold tracking-[0.04em]">
                  {priceLabel(loveNotesPrice.priceCents)}
                </p>
                <p className="mt-0.5 font-mono text-[9px] leading-none tracking-[0.12em] uppercase opacity-85">
                  {t.pricing.approxKhrSingle}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tactile Theme Spread */}
        <section id="themes" aria-labelledby="valentine-themes-title" className="mx-auto mt-16 max-w-6xl scroll-mt-20 px-5 sm:mt-24 sm:px-8">
          <div className="flex flex-col gap-3 border-b border-[#231b17]/14 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={eyebrowClass}>{t.valentine.themesEyebrow}</p>
              <h2
                id="valentine-themes-title"
                className={cx(
                  "mt-2 text-[#231b17]",
                  isKhmer
                    ? "font-[family-name:var(--font-khmer)] text-[clamp(26px,4vw,38px)] leading-[1.3] font-bold"
                    : "font-display text-[clamp(30px,4.6vw,46px)] leading-[1.06]",
                )}
              >
                {t.valentine.themesHeading}
              </h2>
            </div>
            <p className="max-w-[36ch] text-[14.5px] leading-relaxed text-[#6b5d56]">{t.valentine.themesLead}</p>
          </div>

          {/* Two Valentine exclusives featured side by side at the top of the spread */}
          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
            <article className="relative border border-[#231b17]/18 bg-[#fffdf9] p-4 pb-5 shadow-[0_22px_42px_-26px_rgba(35,27,23,0.4)] transition-transform duration-300 hover:rotate-0 sm:p-5 sm:pb-6 lg:-rotate-[0.7deg]">
              <Tape className={`-top-3 left-6 -rotate-[10deg] ${TAPE_TONE}`} />
              <Tape className={`-top-3 right-6 rotate-[9deg] ${TAPE_TONE}`} />
              <Link href="/demo?theme=love-notes" className="group relative block aspect-[4/5] overflow-hidden bg-[#f2e5e2]">
                <Image src="/themes/love-notes.png" alt={t.themesBoard.cards.loveNotes.alt} fill sizes="(max-width: 1024px) 92vw, 520px" className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]" />
              </Link>
              <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-[#231b17]/12 pb-3 font-mono text-[11.5px]">
                <span className="tracking-[0.14em] text-[#6b5d56] uppercase">plate 01 · valentine drop</span>
                <span className="font-bold text-[#5e151d]">
                  {priceLabel(loveNotesPrice.priceCents)}{" "}
                  <span className="font-normal text-[#6b5d56]">({t.pricing.approxKhrSingle})</span>
                </span>
              </div>
              <h3 className="mt-3 font-display text-[28px] leading-tight text-[#231b17]">Love Notes</h3>
              <p className="mt-1.5 max-w-[44ch] text-[14.5px] leading-relaxed text-[#6b5d56]">{t.themesBoard.cards.loveNotes.note}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link href="/dashboard/invites/new?theme=love-notes" className="inline-flex items-center justify-center rounded-[5px] border-[1.5px] border-[#5e151d] bg-[#5e151d] px-4 py-2 text-[13.5px] font-medium text-[#f8f2ec] transition hover:bg-[#460f16]">
                  {t.valentine.useThemeCta}
                </Link>
                <Link href="/demo?theme=love-notes" className={cx(DEMO_LINK, isKhmer && "font-[family-name:var(--font-khmer)]")}>
                  {t.themesBoard.tryLiveDemo}
                </Link>
              </div>
            </article>

            <article className="relative border border-[#231b17]/18 bg-[#fffdf9] p-4 pb-5 shadow-[0_22px_42px_-26px_rgba(35,27,23,0.4)] transition-transform duration-300 hover:rotate-0 sm:p-5 sm:pb-6 lg:mt-6 lg:rotate-[0.7deg]">
              <Tape className={`-top-3 left-6 -rotate-[8deg] ${TAPE_TONE}`} />
              <Tape className={`-top-3 right-6 rotate-[11deg] ${TAPE_TONE}`} />
              <Link href="/demo?theme=valentine-kitten" className="group relative block aspect-[4/5] overflow-hidden bg-[#f7e7ea]">
                <Image src="/themes/valentine-kitten.png" alt={t.themesBoard.cards.valentineKitten.alt} fill sizes="(max-width: 1024px) 92vw, 520px" className="object-cover object-[50%_26%] transition-transform duration-300 group-hover:scale-[1.02]" />
              </Link>
              <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-[#231b17]/12 pb-3 font-mono text-[11.5px]">
                <span className="tracking-[0.14em] text-[#6b5d56] uppercase">plate 02 · valentine drop</span>
                <span className="font-bold text-[#5e151d]">
                  {priceLabel(valentineKittenPrice.priceCents)}{" "}
                  <span className="font-normal text-[#6b5d56]">({t.pricing.approxKhrSingle})</span>
                </span>
              </div>
              <h3 className="mt-3 font-display text-[28px] leading-tight text-[#231b17]">Valentine Kitten</h3>
              <p className="mt-1.5 max-w-[44ch] text-[14.5px] leading-relaxed text-[#6b5d56]">{t.themesBoard.cards.valentineKitten.note}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link href="/dashboard/invites/new?theme=valentine-kitten" className="inline-flex items-center justify-center rounded-[5px] border-[1.5px] border-[#5e151d] bg-[#5e151d] px-4 py-2 text-[13.5px] font-medium text-[#f8f2ec] transition hover:bg-[#460f16]">
                  {t.valentine.useThemeCta}
                </Link>
                <Link href="/demo?theme=valentine-kitten" className={cx(DEMO_LINK, isKhmer && "font-[family-name:var(--font-khmer)]")}>
                  {t.themesBoard.tryLiveDemo}
                </Link>
              </div>
            </article>
          </div>

          {/* Three studio companion prints */}
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
            <CompanionPrint
              id="envelope"
              plate="plate 03"
              name="Envelope"
              src="/landing/envelope-card.png"
              alt={t.themesBoard.cards.envelope.alt}
              imagePosition="object-[50%_26%]"
              priceNode={envelopePrice ? priceLabel(envelopePrice.priceCents) : "$0.99"}
              note={t.themesBoard.cards.envelope.note}
              useThemeLabel={t.valentine.useThemeCta}
              demoLabel={t.valentine.demoLink}
              isKhmer={isKhmer}
              className="sm:rotate-[0.9deg]"
              tapeClassName="-top-2.5 left-1/2 -translate-x-1/2 rotate-[2deg]"
            />
            <CompanionPrint
              id="binder"
              plate="plate 04 · chapters"
              name="Binder"
              src="/landing/binder-card.png"
              alt={t.themesBoard.cards.binder.alt}
              imagePosition="object-[50%_20%]"
              priceNode={binderPrice ? priceLabel(binderPrice.priceCents) : "$0.99"}
              note={t.themesBoard.cards.binder.note}
              useThemeLabel={t.valentine.useThemeCta}
              demoLabel={t.valentine.demoLink}
              isKhmer={isKhmer}
              className="sm:-rotate-[0.9deg] lg:mt-6"
              tapeClassName="-top-2.5 left-1/2 -translate-x-1/2 -rotate-[3deg]"
            />
            <CompanionPrint
              id="kitten-soft"
              plate="plate 05"
              name="Kitten Soft"
              src="/landing/step-ask.png"
              alt={t.themesBoard.cards.kittenSoft.alt}
              imagePosition="object-[50%_28%]"
              priceNode={
                <span className="border border-[#5e151d]/45 px-1.5 py-px text-[10px] tracking-[0.12em] uppercase">
                  {t.hero.freeStamp}
                </span>
              }
              note={t.themesBoard.cards.kittenSoft.note}
              useThemeLabel={t.valentine.useThemeCta}
              demoLabel={t.valentine.demoLink}
              isKhmer={isKhmer}
              className="sm:rotate-[0.8deg]"
              tapeClassName="-top-2.5 left-1/2 -translate-x-1/2 rotate-[2deg]"
            />
          </div>
        </section>

        {/* Bundles + Honest Cambodia KHQR Notice + No-Risk Date Guarantee */}
        <section id="bundles" aria-labelledby="valentine-bundles-title" className="mx-auto mt-16 max-w-5xl scroll-mt-20 px-5 sm:mt-24 sm:px-8">
          <div className="border border-[#231b17]/18 bg-[#fffdf9] p-5 shadow-[0_18px_36px_-26px_rgba(35,27,23,0.38)] sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#231b17]/12 pb-5">
              <div>
                <p className={eyebrowClass}>{t.pricing.bundlesHeading}</p>
                <h2
                  id="valentine-bundles-title"
                  className={cx(
                    "mt-1.5 text-[#231b17]",
                    isKhmer
                      ? "font-[family-name:var(--font-khmer)] text-[clamp(24px,3.6vw,34px)] leading-[1.3] font-bold"
                      : "font-display text-[clamp(26px,3.8vw,38px)] leading-tight",
                  )}
                >
                  {t.pricing.heading}
                </h2>
              </div>
              <p className="text-[13.5px] text-[#6b5d56]">{t.pricing.oneTimeNoSub}</p>
            </div>

            {activeBundles.length > 0 && (
              <div className={cx("mt-6 grid gap-5", activeBundles.length > 1 ? "md:grid-cols-2" : "max-w-lg")}>
                {activeBundles.map((bundle) => {
                  const isTrio = bundle.id === BundleId.ValentineTrio;
                  const name = isTrio ? t.pricing.valentineTrioName : t.pricing.allThemesPassName;
                  const badge = isTrio ? t.pricing.valentineTrioBadge : t.pricing.allThemesPassBadge;
                  const desc = isTrio ? t.pricing.valentineTrioDesc : t.pricing.allThemesPassDesc;
                  const approxKhr = isTrio ? t.pricing.approxKhrTrio : t.pricing.approxKhrAll;

                  return (
                    <article
                      key={bundle.id}
                      className={cx(
                        "flex flex-col justify-between rounded-[6px] border-[1.5px] bg-[#f8f2ec]/65 p-5",
                        isTrio ? "border-[#5e151d]" : "border-[#231b17]",
                      )}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={cx(
                              "inline-flex rounded-[3px] border px-2 py-0.5 text-[11px] font-semibold",
                              isTrio ? "border-[#5e151d] text-[#5e151d]" : "border-[#231b17] text-[#231b17]",
                              isKhmer ? "tracking-normal normal-case" : "font-mono tracking-[0.06em] uppercase",
                            )}
                          >
                            {badge}
                          </span>
                          <p className="font-mono text-[19px] font-bold text-[#231b17]">
                            {formatUsd(bundle.priceCents)}{" "}
                            <span className="text-[12px] font-normal text-[#6b5d56]">({approxKhr})</span>
                          </p>
                        </div>
                        <h3 className="mt-3 text-[19px] font-semibold text-[#231b17]">{name}</h3>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6b5d56]">{desc}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#231b17]/10 pt-3.5">
                        <span className="text-[12px] text-[#6b5d56]">{t.pricing.yoursForever}</span>
                        <Link
                          href="/dashboard/themes"
                          className={cx(
                            "inline-flex shrink-0 items-center justify-center rounded-[5px] border-[1.5px] px-3.5 py-1.5 text-[12.5px] font-medium text-[#f8f2ec] transition",
                            isTrio
                              ? "border-[#5e151d] bg-[#5e151d] hover:bg-[#460f16]"
                              : "border-[#231b17] bg-[#231b17] hover:bg-[#3a2e28]",
                          )}
                        >
                          {t.pricing.unlockBundleCta} →
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Honest Cambodia KHQR Region Notice + No-Risk Date Guarantee */}
            <div className="mt-6 grid gap-4 border-t border-[#231b17]/12 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-[13.5px] font-semibold text-[#231b17]">{t.geoNotice.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6b5d56]">{t.geoNotice.body}</p>
              </div>
              <div className="border-t border-[#231b17]/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[13.5px] font-semibold text-[#231b17]">{t.guarantee.badge}</p>
                  <Link href="/refunds" className="text-[12px] text-[#5e151d] underline underline-offset-4 hover:text-[#231b17]">
                    {isKhmer ? "គោលការណ៍សងប្រាក់ ↗" : "Refund policy ↗"}
                  </Link>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6b5d56]">
                  {t.guarantee.unopenedRule} {t.guarantee.brokenMagicRule}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Compact Editorial "How it goes" Table of Contents Strip */}
        <section id="how" aria-labelledby="valentine-how-title" className="mx-auto mt-20 max-w-5xl scroll-mt-20 px-5 sm:mt-28 sm:px-8">
          <div className="border-y-[1.5px] border-[#231b17]/80 py-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={eyebrowClass}>{t.valentine.howEyebrow}</p>
                <h2
                  id="valentine-how-title"
                  className={cx(
                    "mt-1.5 text-[#231b17]",
                    isKhmer
                      ? "font-[family-name:var(--font-khmer)] text-[clamp(24px,3.6vw,34px)] leading-[1.3] font-bold"
                      : "font-display text-[clamp(28px,4vw,40px)] leading-tight",
                  )}
                >
                  {t.valentine.howHeading}
                </h2>
              </div>
              <p
                className={cx(
                  "text-[11.5px] text-[#6b5d56]",
                  isKhmer ? "text-[13px]" : "font-mono tracking-[0.14em] uppercase",
                )}
              >
                {t.valentine.howTimeNote}
              </p>
            </div>

            <ol className="mt-8 divide-y divide-[#231b17]/12">
              {steps.map((step) => (
                <li key={step.number} className="py-5 first:pt-2 last:pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="shrink-0 font-mono text-[12px] font-bold tracking-[0.14em] text-[#5e151d]">{step.number}</span>
                    <h3
                      className={cx(
                        "leading-snug text-[#231b17]",
                        isKhmer ? "text-[19px] font-semibold sm:text-[21px]" : "font-display text-[21px] sm:text-[24px]",
                      )}
                    >
                      {step.title}
                    </h3>
                    <span aria-hidden="true" className="mx-2 hidden min-w-6 flex-1 -translate-y-1 border-b border-dotted border-[#231b17]/35 sm:block" />
                    <span
                      className={cx(
                        "ml-auto shrink-0 text-[10.5px] text-[#6b5d56] sm:ml-0",
                        isKhmer ? "text-[11.5px]" : "font-mono tracking-[0.14em] uppercase",
                      )}
                    >
                      {step.folio}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[60ch] text-[14.5px] leading-relaxed text-[#6b5d56] sm:pl-8">{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#231b17]/12 pt-6">
              <InkButton
                href="/dashboard/invites/new?theme=love-notes"
                {...trackClick("make_invite_clicked", { location: CtaLocation.Studio })}
                className="border-[#231b17] bg-[#231b17] text-[#f8f2ec] hover:shadow-[3px_3px_0_#5e151d]"
              >
                {t.valentine.primaryCta}
              </InkButton>
              <Link href="/demo?theme=love-notes" className={cx(DEMO_LINK, isKhmer && "font-[family-name:var(--font-khmer)]")}>
                {t.valentine.secondaryCta} →
              </Link>
            </div>
          </div>
        </section>

        {/* Clean Collapsible FAQ */}
        <section id="faq" aria-labelledby="valentine-faq-title" className="mx-auto mt-20 max-w-3xl scroll-mt-20 px-5 sm:mt-24 sm:px-8">
          <p className={eyebrowClass}>{t.valentine.faqEyebrow}</p>
          <h2
            id="valentine-faq-title"
            className={cx(
              "mt-1.5 text-[#231b17]",
              isKhmer
                ? "font-[family-name:var(--font-khmer)] text-[clamp(24px,3.6vw,34px)] leading-[1.3] font-bold"
                : "font-display text-[clamp(28px,4vw,40px)] leading-tight",
            )}
          >
            {t.valentine.faqHeading}
          </h2>
          <div className="mt-8 border-t-[1.5px] border-[#231b17]/80">
            {faq.map(({ q, a }) => (
              <details key={q} className="group border-b border-[#231b17]/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] leading-snug text-[#231b17] [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <span aria-hidden="true" className="shrink-0 font-mono text-[20px] leading-none text-[#5e151d] transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[62ch] pb-5 text-[14.5px] leading-relaxed text-[#6b5d56]">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Letterpress Oxblood Closing Note */}
        <section className="mx-auto mt-20 max-w-5xl px-5 sm:mt-24 sm:px-8">
          <div className="bg-[#5e151d] p-3 text-[#f8f2ec] sm:p-4">
            <div className="border border-[#f8f2ec]/22 px-6 py-10 text-center sm:px-12 sm:py-14">
              <p
                className={cx(
                  "text-[#f0bfc6]",
                  isKhmer ? "text-[12px] font-medium" : "font-mono text-[11px] tracking-[0.22em] uppercase",
                )}
              >
                {t.valentine.eyebrow}
              </p>
              <h2
                className={cx(
                  "mx-auto mt-4 max-w-xl text-balance",
                  isKhmer
                    ? "font-[family-name:var(--font-khmer)] text-[clamp(26px,4vw,40px)] leading-[1.28] font-bold"
                    : "font-display text-[clamp(30px,4.5vw,48px)] leading-[1.08]",
                )}
              >
                {t.valentine.closingHeading}
              </h2>
              <p className="mx-auto mt-3 max-w-[48ch] text-[15px] leading-relaxed text-[#f8f2ec]/80">{t.valentine.closingBody}</p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <Link
                  href="/dashboard/invites/new?theme=love-notes"
                  {...trackClick("make_invite_clicked", { location: CtaLocation.Closing })}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] bg-[#f8f2ec] px-6 py-2.5 text-[14px] font-semibold text-[#5e151d] transition hover:bg-[#fffdf9]"
                >
                  {t.valentine.primaryCta} <Heart className="size-3.5 text-[#5e151d]" strokeWidth={2.4} />
                </Link>
                <Link
                  href="/demo?theme=love-notes"
                  className={cx(
                    "text-[12.5px] text-[#f8f2ec]/90 underline decoration-[#f8f2ec]/40 underline-offset-4 transition hover:decoration-[#f8f2ec]",
                    isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono",
                  )}
                >
                  {t.valentine.closingSecondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t border-[#231b17]/12 bg-[#efe6dc]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-4 px-5 py-9 sm:px-8">
          <Wordmark className="h-[36px] w-auto" />
          <p className="font-mono text-[12px] leading-relaxed text-[#6b5d56]">
            © 2026
            <br />
            answers arrive on telegram
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 text-[14px] text-[#6b5d56] sm:ml-auto">
            <Link href="/" className="py-2 hover:text-[#231b17]">Home</Link>
            <Link href="/demo?theme=love-notes" className="py-2 hover:text-[#231b17]">Demo</Link>
            <Link href="/login" className="py-2 hover:text-[#231b17]">{t.nav.logIn}</Link>
            <Link href="/dashboard" className="py-2 hover:text-[#231b17]">Dashboard</Link>
            <Link href="/terms" className="py-2 hover:text-[#231b17]">Terms</Link>
            <Link href="/privacy" className="py-2 hover:text-[#231b17]">Privacy</Link>
            <Link href="/refunds" className="py-2 hover:text-[#231b17]">Refunds</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default async function ValentinePage() {
  await connection();
  const prices = await landingThemePrices();
  const activeBundles = listActiveBundles();

  const loveNotesPrice = prices["love-notes"] ?? HONEST_SINGLE_FALLBACK;
  const valentineKittenPrice = prices["valentine-kitten"] ?? HONEST_SINGLE_FALLBACK;
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;
  const valentineFaqEn = buildValentineFaq(loveNotesPrice, Locale.En);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: `${SITE_TITLE} · Valentine's Day Invite`,
        applicationCategory: "SocialNetworkingApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/valentine`,
        description: VALENTINE_DESCRIPTION,
        offers: [
          { "@type": "Offer", price: "0.00", priceCurrency: "USD", name: "Kitten Soft Theme (Free)" },
          { "@type": "Offer", price: (loveNotesPrice.priceCents / 100).toFixed(2), priceCurrency: "USD", name: "Love Notes Valentine Theme (one-time unlock)" },
          { "@type": "Offer", price: (valentineKittenPrice.priceCents / 100).toFixed(2), priceCurrency: "USD", name: "Valentine Kitten Theme (one-time unlock)" },
          ...activeBundles.map((bundle) => ({
            "@type": "Offer",
            price: (bundle.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
            name: `${bundle.name} Bundle (one-time unlock)`,
          })),
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: valentineFaqEn.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <LocaleSwitch
        en={
          <ValentineView
            locale={Locale.En}
            loveNotesPrice={loveNotesPrice}
            valentineKittenPrice={valentineKittenPrice}
            envelopePrice={envelopePrice}
            binderPrice={binderPrice}
            activeBundles={activeBundles}
          />
        }
        km={
          <ValentineView
            locale={Locale.Km}
            loveNotesPrice={loveNotesPrice}
            valentineKittenPrice={valentineKittenPrice}
            envelopePrice={envelopePrice}
            binderPrice={binderPrice}
            activeBundles={activeBundles}
          />
        }
      />
    </>
  );
}
