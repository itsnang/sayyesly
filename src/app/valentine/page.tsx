import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Envelope, Heart, Sparkle } from "@/components/shared/doodles";
import { InkButton, PaperButton, Tape, Wordmark } from "@/components/shared/studio";
import { buttonClass, SalePrice } from "@/components/shared/ui";
import { landingThemePrices } from "@/features/landing/server/theme-prices";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { isOnSale, percentOff, type ThemePrice } from "@/lib/format";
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
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/valentine",
    title: `${VALENTINE_TITLE} · ${SITE_TITLE}`,
    description: VALENTINE_DESCRIPTION,
  },
  twitter: {
    ...BASE_TWITTER,
    title: `${VALENTINE_TITLE} · ${SITE_TITLE}`,
    description: VALENTINE_DESCRIPTION,
  },
};

const LOVE_NOTES_FALLBACK_PRICE: ThemePrice = { priceCents: 99, regularPriceCents: 199 };

const VALENTINE_STEPS = [
  {
    number: "01",
    title: "Tap the Valentine preset",
    body: "Start with \"Will you be my valentine?\" already written, then tweak the wording, add their name, and pick Love Notes or any other Theme.",
  },
  {
    number: "02",
    title: "Add your plan & a song",
    body: "Drop in the dinner spot, a multi-stop day, photos, and a YouTube track that starts playing the moment they open the letter.",
  },
  {
    number: "03",
    title: "Send one link anywhere",
    body: "Text it on Telegram, Instagram, or iMessage. They don't need an account — and the second they say yes, their answer lands in your Telegram.",
  },
] as const;

const VALENTINE_FAQ = [
  {
    q: "How does a \"Will you be my Valentine\" link work?",
    a: "You build a short interactive invite in about a minute and get a single link. When they open it, they break the wax seal, hear your song, read your Valentine's Day plan, and tap yes with a time that works for them.",
  },
  {
    q: "Do they need an account or an app to open it?",
    a: "No. Your Valentine opens the link straight in their phone browser — no sign-up, no app download. You log in with Telegram so sayyesly can message you the moment they answer.",
  },
  {
    q: "How much does the Love Notes Valentine Theme cost?",
    a: "Love Notes is $0.99 right now (50% off $1.99) as a one-time unlock — no subscription, yours for every invite after. Kitten Soft is always free if you want to ask for $0.",
  },
  {
    q: "Can I plan a full Valentine's Day with multiple stops?",
    a: "Yes. Pick the Valentine's Chapters preset with the Binder Theme to map out coffee, a sunset walk, and dinner as tabbed chapters — or keep it simple with one candlelit dinner spot in Love Notes.",
  },
  {
    q: "How will I know when they say yes?",
    a: "The sayyesly Telegram bot pings you right away with their answer, the time they picked, and any note they left you.",
  },
] as const;

export default async function ValentinePage() {
  await connection();
  const prices = await landingThemePrices();

  const loveNotesPrice = prices["love-notes"] ?? LOVE_NOTES_FALLBACK_PRICE;
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;

  const themeCards = [
    {
      id: "love-notes",
      name: "Love Notes",
      src: "/themes/love-notes.png",
      alt: "Love Notes Valentine invite theme: burgundy wax-sealed love letter",
      badge: isOnSale(loveNotesPrice) ? `${percentOff(loveNotesPrice)}% off` : "valentine",
      price: <SalePrice price={loveNotesPrice} />,
      note: "Burgundy wax-sealed love letter with cream stationery, your song, and a keepsake card when they say yes.",
      demoHref: "/demo?theme=love-notes",
      createHref: "/dashboard/invites/new?theme=love-notes",
      featured: true,
    },
    {
      id: "envelope",
      name: "Envelope",
      src: "/landing/envelope-card.png",
      alt: "Envelope invite theme: sealed letter that opens into handwritten stationery",
      badge: envelopePrice && isOnSale(envelopePrice) ? `${percentOff(envelopePrice)}% off` : "letter",
      price: envelopePrice ? <SalePrice price={envelopePrice} /> : "One-time unlock",
      note: "A classic sealed envelope that unfolds into a handwritten dinner letter and time picker.",
      demoHref: "/demo?theme=envelope",
      createHref: "/dashboard/invites/new?theme=envelope",
      featured: false,
    },
    {
      id: "kitten-soft",
      name: "Kitten Soft",
      src: "/landing/step-ask.png",
      alt: "Kitten Soft free invite theme: pink grid paper with a flower kitten",
      badge: "free",
      price: "Free",
      note: "Soft pink grid paper, a kitten holding flowers, and your Valentine's question in marker. Always $0.",
      demoHref: "/demo?theme=kitten-soft",
      createHref: "/dashboard/invites/new?theme=kitten-soft",
      featured: false,
    },
    {
      id: "binder",
      name: "Binder",
      src: "/landing/binder-card.png",
      alt: "Binder invite theme: tabbed notebook for a multi-stop Valentine's Day",
      badge: binderPrice && isOnSale(binderPrice) ? `${percentOff(binderPrice)}% off` : "chapters",
      price: binderPrice ? <SalePrice price={binderPrice} /> : "One-time unlock",
      note: "A tabbed notebook built for Valentine's Chapters — coffee, flowers, sunset walk, and dinner.",
      demoHref: "/demo?theme=binder",
      createHref: "/dashboard/invites/new?theme=binder",
      featured: false,
    },
  ];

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
          {
            "@type": "Offer",
            price: "0.00",
            priceCurrency: "USD",
            name: "Kitten Soft Theme (Free)",
          },
          {
            "@type": "Offer",
            price: (loveNotesPrice.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
            name: "Love Notes Valentine Theme (one-time unlock)",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: VALENTINE_FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      },
    ],
  };

  return (
    <div className="studio w-full overflow-x-clip bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="sticky top-0 z-40 border-b border-[#6e1d2b]/12 bg-canvas/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 text-[14px] sm:px-8">
          <Link href="/" aria-label="sayyesly, home" className="shrink-0">
            <Wordmark className="h-9 w-auto sm:h-10" />
          </Link>
          <nav aria-label="Valentine navigation" className="hidden items-center gap-6 text-muted md:flex">
            <a href="#themes" className="hover:text-ink">Themes</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <Link href="/demo?theme=love-notes" className="hover:text-ink">Live demo</Link>
          </nav>
          <div className="flex items-center gap-3 whitespace-nowrap">
            <Link href="/demo?theme=love-notes" className="hidden py-2 text-muted hover:text-ink sm:inline-block">
              Try demo
            </Link>
            <Link
              href="/dashboard/invites/new?theme=love-notes"
              {...trackClick("make_invite_clicked", { location: CtaLocation.Nav })}
              className="rounded-[6px] border-[1.5px] border-[#6e1d2b] bg-[#6e1d2b] px-4 py-1.5 font-medium text-[#fbf6ef] transition hover:bg-[#531520] max-sm:px-3 max-sm:text-[13px]"
            >
              Ask your Valentine
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Burgundy, blush & cream stationery hero */}
        <section className="relative overflow-hidden border-b border-[#6e1d2b]/12 bg-[radial-gradient(circle_at_top,#fae8eb_0%,#fbf6ef_62%)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <Heart className="absolute top-10 left-[7%] size-7 -rotate-12 text-[#6e1d2b]/25 max-sm:hidden" />
            <Sparkle className="absolute top-20 right-[9%] size-7 text-[#6e1d2b]/30 max-sm:hidden" />
            <Envelope className="absolute right-[6%] bottom-10 w-16 rotate-6 text-[#6e1d2b]/18 max-lg:hidden" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#6e1d2b]/20 bg-[#fae8eb]/90 px-3.5 py-1 font-mono text-[11.5px] tracking-[0.08em] text-[#6e1d2b] uppercase">
                <Heart className="size-3.5 text-[#6e1d2b]" strokeWidth={2.5} />
                Valentine&apos;s Day · Love Notes {isOnSale(loveNotesPrice) ? `${percentOff(loveNotesPrice)}% off` : "is here"}
              </p>

              <h1 className="mt-5 font-display text-[clamp(34px,5vw,56px)] leading-[1.08] tracking-[-0.015em] text-balance text-ink">
                Ask them to be your{" "}
                <em className="pr-1.5 font-serif text-[#6e1d2b] italic">Valentine</em> with a link they&apos;ll actually keep.
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-pretty text-muted sm:text-[17px] lg:mx-0">
                Skip the plain text. Send a wax-sealed Love Notes letter with your question, the dinner plan, and your song.
                They tap yes right in their browser — and their answer lands in your Telegram.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <InkButton
                  href="/dashboard/invites/new?theme=love-notes"
                  {...trackClick("make_invite_clicked", { location: CtaLocation.Hero })}
                  className="border-[#6e1d2b] bg-[#6e1d2b] text-[#fbf6ef] hover:bg-[#531520]"
                >
                  Make a Valentine invite <Heart className="size-3.5 text-[#f7b2bd]" strokeWidth={2.4} />
                </InkButton>
                <Link
                  href="/demo?theme=love-notes"
                  className={buttonClass("secondary", "md", "border-[#6e1d2b]/25 bg-card/85 px-5 text-[#6e1d2b] hover:border-[#6e1d2b]")}
                >
                  Try Love Notes demo
                </Link>
              </div>

              <p className="mt-4 text-[13px] leading-snug text-muted">
                <span className="whitespace-nowrap">Kitten Soft is free ·</span>{" "}
                <span className="whitespace-nowrap">Love Notes is <SalePrice price={loveNotesPrice} /> once ·</span>{" "}
                <span className="whitespace-nowrap">no account needed for them</span>
              </p>
            </div>

            {/* Featured stationery Polaroid card */}
            <div className="relative mx-auto w-full max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rotate-2 rounded-[18px] border border-[#6e1d2b]/15 bg-[#fae8eb]/70"
              />
              <Link
                href="/demo?theme=love-notes"
                className="group relative block -rotate-1 rounded-[14px] border border-[#6e1d2b]/20 bg-card p-3.5 pb-5 shadow-[0_24px_44px_-22px_rgba(77,18,29,0.42)] transition-transform duration-200 hover:-translate-y-1 hover:rotate-0"
              >
                <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[8px] bg-[#f6e8ea]">
                  <Image
                    src="/themes/love-notes.png"
                    alt="Love Notes Valentine's Day invite preview"
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, 360px"
                    className="object-cover object-top"
                  />
                  {isOnSale(loveNotesPrice) && (
                    <span className="absolute top-3 right-3 rotate-[-6deg] rounded-[4px] border-[1.5px] border-[#6e1d2b] bg-[#fbf6ef]/95 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#6e1d2b] uppercase">
                      {percentOff(loveNotesPrice)}% off
                    </span>
                  )}
                </span>
                <div className="mt-3.5 flex items-baseline justify-between gap-2 px-1">
                  <div>
                    <p className="font-mono text-[14px] font-semibold text-ink">love notes</p>
                    <p className="text-[12.5px] text-muted">Will you be my valentine?</p>
                  </div>
                  <div className="text-right font-mono text-[13px] text-[#6e1d2b]">
                    <SalePrice price={loveNotesPrice} />
                  </div>
                </div>
                <p className="mt-2.5 px-1 font-mono text-[11.5px] text-[#6e1d2b] group-hover:underline">
                  open live interactive demo →
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* Valentine Themes showcase */}
        <section id="themes" aria-labelledby="valentine-themes-title" className="mx-auto mt-20 max-w-6xl scroll-mt-24 px-5 sm:mt-24 sm:px-8">
          <div className="mx-auto max-w-xl text-center">
            <p className="font-mono text-[12px] tracking-[0.12em] text-[#6e1d2b] uppercase">Four ways to ask</p>
            <h2 id="valentine-themes-title" className="mt-2 font-display text-[clamp(28px,4vw,42px)] leading-tight text-ink">
              Pick the mood that fits them
            </h2>
            <p className="mt-2.5 text-[15px] text-muted">
              Every Theme includes your question, date plan, song, and instant Telegram reply. Try any of them live before you send.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {themeCards.map((card) => (
              <div
                key={card.id}
                className={`flex flex-col rounded-[14px] border p-3.5 shadow-[0_14px_28px_-18px_rgba(77,18,29,0.28)] ${
                  card.featured
                    ? "border-[#6e1d2b]/35 bg-[#fff9f9] ring-1 ring-[#6e1d2b]/15"
                    : "border-hairline bg-card"
                }`}
              >
                <Link
                  href={card.demoHref}
                  className="group relative block aspect-square overflow-hidden rounded-[8px] bg-surface"
                >
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 44vw, 250px"
                    className="object-cover object-[50%_28%] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {card.badge && (
                    <span className="absolute top-2.5 right-2.5 rotate-[-5deg] rounded-[4px] border border-[#6e1d2b]/45 bg-card/92 px-2 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.08em] text-[#6e1d2b] uppercase">
                      {card.badge}
                    </span>
                  )}
                </Link>

                <div className="mt-3.5 flex items-baseline justify-between gap-2">
                  <h3 className="font-mono text-[14px] font-semibold text-ink">{card.name}</h3>
                  <span className="font-mono text-[12.5px] text-muted">{card.price}</span>
                </div>

                <p className="mt-1.5 flex-1 text-[13.5px] leading-snug text-muted">{card.note}</p>

                <div className="mt-4 flex items-center gap-2 pt-2">
                  <Link
                    href={card.createHref}
                    className={`inline-flex flex-1 items-center justify-center rounded-[6px] px-3 py-2 text-[12.5px] font-medium transition ${
                      card.featured
                        ? "bg-[#6e1d2b] text-[#fbf6ef] hover:bg-[#531520]"
                        : "border border-ink/20 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-canvas"
                    }`}
                  >
                    Use Theme
                  </Link>
                  <Link
                    href={card.demoHref}
                    className="inline-flex items-center justify-center rounded-[6px] border border-hairline px-3 py-2 font-mono text-[11.5px] text-muted transition hover:border-ink/40 hover:text-ink"
                  >
                    Demo
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3-step flow */}
        <section id="how" aria-labelledby="valentine-how-title" className="mx-auto mt-24 max-w-6xl scroll-mt-24 px-5 sm:mt-28 sm:px-8">
          <div className="rounded-[20px] border border-[#6e1d2b]/15 bg-[#fae8eb]/45 px-6 py-12 sm:px-10 sm:py-14">
            <div className="mx-auto max-w-xl text-center">
              <p className="font-mono text-[12px] tracking-[0.12em] text-[#6e1d2b] uppercase">Takes about a minute</p>
              <h2 id="valentine-how-title" className="mt-2 font-display text-[clamp(28px,4vw,40px)] leading-tight text-ink">
                How it goes
              </h2>
            </div>

            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {VALENTINE_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="rounded-[14px] border border-[#6e1d2b]/12 bg-card/90 p-6 shadow-[0_10px_22px_-16px_rgba(77,18,29,0.22)]"
                >
                  <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-[#6e1d2b]">{step.number}</span>
                  <h3 className="mt-2 font-display text-[21px] leading-snug text-ink">{step.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <InkButton
                href="/dashboard/invites/new?theme=love-notes"
                {...trackClick("make_invite_clicked", { location: CtaLocation.Studio })}
                className="border-[#6e1d2b] bg-[#6e1d2b] text-[#fbf6ef] hover:bg-[#531520]"
              >
                Start with Be My Valentine preset
              </InkButton>
              <PaperButton href="/demo?theme=love-notes">
                Open Love Notes demo
              </PaperButton>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="valentine-faq-title" className="mx-auto mt-24 max-w-3xl scroll-mt-24 px-5 sm:mt-28 sm:px-8">
          <div className="text-center">
            <h2 id="valentine-faq-title" className="font-display text-[clamp(28px,4vw,40px)] leading-tight text-ink">
              Valentine&apos;s Day FAQ
            </h2>
            <p className="mt-2 text-[15px] text-muted">Everything you need to know before you send the link.</p>
          </div>

          <dl className="mt-10 divide-y divide-hairline border-y border-hairline">
            {VALENTINE_FAQ.map(({ q, a }) => (
              <div key={q} className="py-5">
                <dt className="font-display text-[19px] leading-snug text-ink">{q}</dt>
                <dd className="mt-2 text-[14.5px] leading-relaxed text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto mt-24 max-w-5xl px-5 sm:mt-28 sm:px-8">
          <div className="relative overflow-hidden rounded-[22px] bg-[#4d121d] px-6 py-12 text-center text-[#fbf6ef] shadow-[0_24px_48px_-24px_rgba(77,18,29,0.6)] sm:px-12 sm:py-16">
            <Sparkle aria-hidden="true" className="mx-auto size-7 text-[#f7b2bd]" />
            <h2 className="mt-4 font-display text-[clamp(30px,4.5vw,48px)] leading-[1.1] text-balance">
              Go on. Ask them to be your Valentine.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-[#fbf6ef]/80">
              Build your Love Notes invite in a minute — or start free with Kitten Soft. Add a song, send one link, and wait for the ping.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard/invites/new?theme=love-notes"
                {...trackClick("make_invite_clicked", { location: CtaLocation.Closing })}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] bg-[#fbf6ef] px-6 py-2.5 text-[14.5px] font-semibold text-[#4d121d] transition hover:bg-[#fae8eb]"
              >
                Make a Valentine invite <Heart className="size-3.5 text-[#6e1d2b]" strokeWidth={2.5} />
              </Link>
              <Link
                href="/demo?theme=love-notes"
                className="inline-flex min-h-11 items-center justify-center rounded-[8px] border border-[#fbf6ef]/30 px-5 py-2.5 text-[14.5px] font-medium text-[#fbf6ef] transition hover:bg-[#fbf6ef]/10"
              >
                Try the demo first
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-24 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-4 px-5 py-9 sm:px-8">
          <Wordmark className="h-[38px] w-auto" />
          <p className="font-mono text-[12px] leading-relaxed text-muted">
            © 2026
            <br />
            answers arrive on telegram
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 text-[14px] text-muted sm:ml-auto">
            <Link href="/" className="py-2 hover:text-ink">Home</Link>
            <Link href="/demo?theme=love-notes" className="py-2 hover:text-ink">Demo</Link>
            <Link href="/login" className="py-2 hover:text-ink">Log in</Link>
            <Link href="/dashboard" className="py-2 hover:text-ink">Dashboard</Link>
            <Link href="/terms" className="py-2 hover:text-ink">Terms</Link>
            <Link href="/privacy" className="py-2 hover:text-ink">Privacy</Link>
            <Link href="/refunds" className="py-2 hover:text-ink">Refunds</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
