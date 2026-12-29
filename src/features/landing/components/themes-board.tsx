import Image from "next/image";
import Link from "next/link";
import { Heart, Sparkle, Star } from "@/components/shared/doodles";
import { Tape } from "@/components/shared/studio";
import { formatUsd, isOnSale, percentOff, priceLabel, type ThemePrice } from "@/lib/format";
import type { LandingThemePrices } from "../server/theme-prices";
import { ThemesMotion } from "./themes-motion";

/** Hand-stamped ink price tag pressed onto the corner of each studio print. */
function PrintStamp({ price, label, tilt }: { price: ThemePrice | "free"; label?: string; tilt: string }) {
  if (price === "free") {
    return (
      <span
        data-stamp=""
        className={`pointer-events-none absolute top-2.5 right-2.5 inline-flex flex-col items-center rounded-[2px] border-[1.5px] border-ink/80 bg-card/92 px-2 py-1 font-mono text-[11px] leading-none font-bold tracking-[0.14em] text-ink uppercase shadow-[0_2px_6px_-2px_rgba(45,22,15,0.28)] ring-1 ring-ink/15 ring-inset ${tilt}`}
      >
        FREE
      </span>
    );
  }

  if (isOnSale(price)) {
    return (
      <span
        data-stamp=""
        className={`pointer-events-none absolute top-2.5 right-2.5 inline-flex flex-col items-end rounded-[2px] border-[1.5px] border-rose-deep/85 bg-card/94 px-2 py-1 font-mono leading-none text-rose-deep shadow-[0_2px_6px_-2px_rgba(94,21,29,0.28)] ring-1 ring-rose-deep/20 ring-inset ${tilt}`}
      >
        <span className="text-[9px] font-bold tracking-[0.14em] uppercase">{percentOff(price)}% off</span>
        <span className="mt-0.5 inline-flex items-baseline gap-1 text-[11.5px] font-bold">
          <span className="sr-only">was</span>
          <s className="text-[10px] font-normal text-muted">{formatUsd(price.regularPriceCents)}</s>
          <span className="sr-only">, now</span>
          <span>{priceLabel(price.priceCents)}</span>
        </span>
      </span>
    );
  }

  return (
    <span
      data-stamp=""
      className={`pointer-events-none absolute top-2.5 right-2.5 inline-flex flex-col items-end rounded-[2px] border-[1.5px] border-rose-deep/80 bg-card/92 px-2 py-1 font-mono leading-none text-rose-deep shadow-[0_2px_6px_-2px_rgba(45,22,15,0.25)] ring-1 ring-rose-deep/20 ring-inset ${tilt}`}
    >
      {label && <span className="text-[8.5px] tracking-[0.14em] uppercase">{label}</span>}
      <span className="text-[11px] font-bold">{priceLabel(price.priceCents)}</span>
    </span>
  );
}

type CornerTapeLayout = "corners" | "skewed-left" | "skewed-right";

function CornerTapes({ layout }: { layout: CornerTapeLayout }) {
  if (layout === "corners") {
    return (
      <>
        <Tape className="-top-2.5 -left-3 h-5 w-14 -rotate-[32deg]" />
        <Tape className="-top-2.5 -right-3 h-5 w-14 rotate-[30deg]" />
      </>
    );
  }
  if (layout === "skewed-left") {
    return (
      <>
        <Tape className="-top-2.5 -left-2.5 h-5 w-16 -rotate-[24deg]" />
        <Tape className="-top-2 -right-3 h-4 w-12 rotate-[28deg]" />
      </>
    );
  }
  return (
    <>
      <Tape className="-top-2 -left-3 h-4 w-12 -rotate-[22deg]" />
      <Tape className="-top-2.5 -right-2.5 h-5 w-16 rotate-[34deg]" />
    </>
  );
}

function StudioPrint({
  index,
  src,
  alt,
  caption,
  price,
  stampLabel,
  stampTilt,
  note,
  href,
  tapeLayout,
  featured,
  className,
}: {
  index: string;
  src: string;
  alt: string;
  caption: string;
  price: ThemePrice | "free";
  stampLabel?: string;
  stampTilt: string;
  /** One line on what the Theme looks like. */
  note: string;
  href: string;
  tapeLayout: CornerTapeLayout;
  featured?: boolean;
  className: string;
}) {
  return (
    <Link
      href={href}
      data-deal=""
      data-lift=""
      className={`group relative block w-[256px] rounded-[2px] border border-ink/15 bg-card p-3 pb-4 shadow-[0_18px_32px_-16px_rgba(48,24,16,0.44),0_4px_10px_-4px_rgba(48,24,16,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose motion-reduce:transition-transform motion-reduce:hover:rotate-0 ${className}`}
    >
      <CornerTapes layout={tapeLayout} />
      <span className="relative block aspect-square overflow-hidden border border-ink/10 bg-surface">
        <Image src={src} alt={alt} fill sizes="256px" className="object-cover object-[50%_30%]" />
        <PrintStamp price={price} {...(stampLabel ? { label: stampLabel } : {})} tilt={stampTilt} />
      </span>
      <span className="mt-3 flex items-baseline justify-between gap-2 font-mono text-[13px] text-ink">
        <span>
          <span aria-hidden="true" className="mr-1.5 text-[11px] text-faint">
            {index}
          </span>
          {caption}
        </span>
        {featured && <span className="text-[10px] tracking-[0.12em] text-rose-deep uppercase">feb 14</span>}
      </span>
      <span className="mt-1.5 block text-[13px] leading-relaxed text-muted">{note}</span>
      <span className="mt-2.5 inline-flex items-center gap-1 border-b border-dashed border-ink/25 pb-0.5 font-mono text-[11.5px] text-muted transition-colors group-hover:border-ink group-hover:text-ink">
        try live demo →
      </span>
    </Link>
  );
}

const STICKY_NOTE_ITEMS = [
  "your question & date plan",
  "a calendar in your time zone",
  "instant Telegram answer ping",
  "add to calendar & story card",
  "photos & looping song on Paid themes ♪",
] as const;

export function ThemesBoard({ prices }: { prices: LandingThemePrices }) {
  const loveNotesPrice = prices["love-notes"];
  const valentineKittenPrice = prices["valentine-kitten"];
  const sweetFilePrice = prices["sweet-file"];
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;

  const activeIds = [
    ...(loveNotesPrice !== undefined ? ["love-notes"] : []),
    ...(valentineKittenPrice !== undefined ? ["valentine-kitten"] : []),
    ...(sweetFilePrice !== undefined ? ["sweet-file"] : []),
    ...(envelopePrice !== undefined ? ["envelope"] : []),
    ...(binderPrice !== undefined ? ["binder"] : []),
    "kitten-soft",
  ];
  const indexOf = (id: string) => String(activeIds.indexOf(id) + 1).padStart(2, "0");
  const themeCount = String(activeIds.length).padStart(2, "0");

  return (
    <section id="themes" aria-labelledby="themes-title" className="mx-auto mt-28 max-w-6xl scroll-mt-24 px-5 sm:mt-36 sm:px-8">
      <div className="text-center">
        <h2 id="themes-title" className="font-display text-[clamp(30px,4vw,44px)] leading-tight text-ink">
          Pick a mood
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-muted">
          A Theme is the paper and the personality. Your question, plan, song and Telegram ping work the same in all of them.
        </p>
      </div>

      <ThemesMotion>
        {/* Physical studio pinning surface: warm kraft/linen board with drafting dots */}
        <div className="relative mt-12 rounded-[4px] border border-ink/12 bg-surface/75 bg-[radial-gradient(rgba(35,27,23,0.085)_1px,transparent_1px)] [background-size:20px_20px] px-4 pt-6 pb-14 shadow-[inset_0_1px_0_rgba(255,253,249,0.85)] sm:mt-14 sm:px-8 sm:pt-7 sm:pb-16">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink/15 pb-3 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
            <span>studio desk · {themeCount} curated themes</span>
            <Link
              href="/valentine"
              className="inline-flex items-center gap-1.5 text-rose-deep transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose"
            >
              <Heart className="size-3 fill-rose/20 text-rose-deep" strokeWidth={2.2} />
              <span>valentine&apos;s lookbook →</span>
            </Link>
          </div>

          <div className="relative flex flex-wrap items-start justify-center gap-x-10 gap-y-14">
            {loveNotesPrice !== undefined && (
              <StudioPrint
                index={indexOf("love-notes")}
                src="/themes/love-notes.png"
                alt="the Love Notes Theme: a burgundy wax-sealed Valentine love letter"
                caption="love notes"
                price={loveNotesPrice}
                stampLabel="valentine"
                stampTilt="-rotate-[7deg]"
                note="Burgundy wax-sealed love letter with your question, a song and a keepsake card."
                href="/demo?theme=love-notes"
                tapeLayout="corners"
                featured
                className="-rotate-[2.5deg]"
              />
            )}
            {valentineKittenPrice !== undefined && (
              <StudioPrint
                index={indexOf("valentine-kitten")}
                src="/themes/valentine-kitten.png"
                alt="the Valentine Kitten Theme: a blush cupid kitten Valentine invite"
                caption="valentine kitten"
                price={valentineKittenPrice}
                stampLabel="valentine"
                stampTilt="rotate-[6deg]"
                note="Playful cupid kitten on blush stationery with your question, a song and a keepsake card."
                href="/demo?theme=valentine-kitten"
                tapeLayout="skewed-right"
                featured
                className="rotate-[1.9deg] sm:mt-3"
              />
            )}
            {sweetFilePrice !== undefined && (
              <StudioPrint
                index={indexOf("sweet-file")}
                src="/themes/sweet-file.png"
                alt="the Sweet File Theme: butter-yellow and slate-blue patisserie stationery folders"
                caption="sweet file"
                price={sweetFilePrice}
                stampLabel="stops"
                stampTilt="-rotate-[6deg]"
                note="Manila folders, paperclipped typewriter cards and a hand-circled calendar for multi-stop dates."
                href="/demo?theme=sweet-file"
                tapeLayout="skewed-left"
                className="-rotate-[1.6deg] sm:mt-1"
              />
            )}
            {envelopePrice !== undefined && (
              // The sealed envelope on top of a second photo of the opened letter, like a small stack.
              <div className="relative mt-2 sm:mr-20 sm:mt-4">
                <div
                  aria-hidden="true"
                  data-deal=""
                  className="absolute inset-x-0 top-0 translate-x-24 translate-y-6 rotate-[9deg] rounded-[2px] border border-ink/15 bg-card p-3 shadow-[0_18px_32px_-16px_rgba(48,24,16,0.44)] max-sm:translate-x-3 max-sm:translate-y-10"
                >
                  <span className="relative block aspect-square overflow-hidden border border-ink/10 bg-surface">
                    <Image src="/landing/envelope-letter.png" alt="" fill sizes="256px" className="object-cover object-top" />
                  </span>
                </div>
                <StudioPrint
                  index={indexOf("envelope")}
                  src="/landing/envelope-card.png"
                  alt="the Envelope Theme: a sealed envelope that opens into a letter"
                  caption="envelope"
                  price={envelopePrice}
                  stampLabel="letter"
                  stampTilt="rotate-[6deg]"
                  note="A sealed envelope that opens into a handwritten letter with your plan."
                  href="/demo?theme=envelope"
                  tapeLayout="skewed-left"
                  className="-rotate-[1.8deg]"
                />
              </div>
            )}
            {binderPrice !== undefined && (
              <StudioPrint
                index={indexOf("binder")}
                src="/landing/binder-card.png"
                alt="the Binder Theme: a tabbed notebook for a multi-stop day"
                caption="binder"
                price={binderPrice}
                stampLabel="chapters"
                stampTilt="-rotate-[6deg]"
                note="A tabbed notebook that walks through your day, chapter by chapter."
                href="/demo?theme=binder"
                tapeLayout="corners"
                className="rotate-[2.2deg] sm:mt-2"
              />
            )}
            <StudioPrint
              index={indexOf("kitten-soft")}
              src="/landing/step-ask.png"
              alt="the Kitten Soft Theme"
              caption="kitten soft"
              price="free"
              stampTilt="rotate-[7deg]"
              note="Pink grid paper, a kitten with flowers and your words in marker."
              href="/demo?theme=kitten-soft"
              tapeLayout="skewed-right"
              className="-rotate-[1.4deg] sm:mt-4"
            />

            {/* sticky note pinned on the corner of the studio desk */}
            <div
              data-sticky=""
              className="relative w-[236px] rotate-[1.8deg] rounded-[2px] border border-ink/10 bg-[#fbe99a] p-5 pt-6 shadow-[0_14px_26px_-16px_rgba(60,30,20,0.45)] sm:mt-4"
            >
              <Tape className="-top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 -rotate-[4deg]" />
              <p className="font-mono text-[12px] tracking-[0.06em] text-ink uppercase">every Theme comes with</p>
              <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink">
                {STICKY_NOTE_ITEMS.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-rose-deep">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11.5px] leading-relaxed text-ink/70">paid Themes: pay once with any KHQR banking app</p>
            </div>

            <Star aria-hidden data-pop="" className="absolute -top-2 left-[8%] size-6 fill-sun text-ink max-md:hidden" />
            <Sparkle aria-hidden data-pop="" className="absolute right-[6%] bottom-2 size-7 text-ink max-md:hidden" />
            <Heart aria-hidden data-pop="" className="absolute bottom-0 left-[14%] size-5 text-rose max-md:hidden" />
          </div>
        </div>
      </ThemesMotion>
    </section>
  );
}
