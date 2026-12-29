import Image from "next/image";
import Link from "next/link";
import { Cloud, Envelope, Flower, Heart, Leaf, Loop, Petal, Sparkle, Spiral, Squiggle, Star } from "@/components/shared/doodles";
import { InkButton, Tape } from "@/components/shared/studio";
import { buttonClass } from "@/components/shared/ui";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { formatUsd, isOnSale, percentOff, priceLabel, type ThemePrice } from "@/lib/format";
import type { LandingThemePrices } from "../server/theme-prices";
import { HeroMotion } from "./hero-motion";

/**
 * Doodles in a loose arc around the headline (positions are % of the hero box).
 * On phones only a few stay, in a band above the text, so nothing covers it.
 */
function DoodleArc() {
  return (
    <div aria-hidden="true" data-doodles="" className="pointer-events-none absolute inset-0">
      {/* kept on phones: the top band */}
      <Heart className="absolute top-[3%] left-[8%] size-6 text-ink sm:top-[14%] sm:left-[9%] sm:size-7" />
      <Leaf fill="var(--color-sage)" className="absolute top-[2%] left-[22%] w-9 text-ink sm:top-[6%] sm:left-[26%] sm:w-10" />
      <Loop className="absolute top-[3%] right-[22%] w-16 -scale-x-100 text-ink sm:top-[5%] sm:right-[20%] sm:w-20" />
      <Cloud fill="var(--color-sky)" className="absolute top-[4%] right-[4%] w-12 -scale-x-100 text-ink sm:top-[42%] sm:right-[3%] sm:w-16" />

      {/* wide screens: the rest of the arc (on tablets the headline runs into it) */}
      <div className="max-lg:hidden">
        <Loop className="absolute top-[4%] left-[18%] w-16 text-ink" />
        <Cloud fill="var(--color-sky)" className="absolute top-[26%] left-[3%] w-14 text-ink" />
        <Spiral className="absolute top-[38%] left-[14%] size-9 text-ink" />
        <Sparkle className="absolute top-[52%] left-[6%] size-7 text-ink" />
        <Petal fill="var(--color-coral)" className="absolute top-[62%] left-[16%] w-9 text-ink" />
        <Squiggle className="absolute top-[74%] left-[2%] w-14 text-ink" />
        <Star className="absolute top-[1%] left-[56%] size-6 text-ink" />
        <Flower fill="var(--color-rose-soft)" className="absolute top-[18%] right-[6%] w-12 text-ink" />
        <Sparkle className="absolute top-[30%] right-[18%] size-6 text-ink" />
        <Heart className="absolute top-[58%] right-[14%] size-6 text-rose" />
        <Leaf fill="var(--color-sage)" className="absolute top-[66%] right-[4%] w-9 rotate-45 text-ink" />
      </div>
    </div>
  );
}

/** Rubber-stamped ink price tag pressed onto the corner of a postcard print. */
function RubberPriceStamp({ price, tilt }: { price: ThemePrice | "free"; tilt: string }) {
  if (price === "free") {
    return (
      <span
        className={`pointer-events-none absolute top-2 right-2 inline-flex flex-col items-center rounded-[2px] border-[1.5px] border-ink/80 bg-card/92 px-2 py-1 font-mono text-[10.5px] leading-none font-bold tracking-[0.14em] text-ink uppercase shadow-[0_2px_6px_-2px_rgba(45,22,15,0.28)] ring-1 ring-ink/15 ring-inset ${tilt}`}
      >
        FREE
      </span>
    );
  }

  if (isOnSale(price)) {
    return (
      <span
        className={`pointer-events-none absolute top-2 right-2 inline-flex flex-col items-end rounded-[2px] border-[1.5px] border-rose-deep/85 bg-card/94 px-2 py-1 font-mono leading-none text-rose-deep shadow-[0_2px_6px_-2px_rgba(94,21,29,0.28)] ring-1 ring-rose-deep/20 ring-inset ${tilt}`}
      >
        <span className="text-[8.5px] font-bold tracking-[0.14em] uppercase">{percentOff(price)}% off</span>
        <span className="mt-0.5 inline-flex items-baseline gap-1 text-[11px] font-bold">
          <span className="sr-only">was</span>
          <s className="text-[9.5px] font-normal text-muted">{formatUsd(price.regularPriceCents)}</s>
          <span className="sr-only">, now</span>
          <span>{priceLabel(price.priceCents)}</span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`pointer-events-none absolute top-2 right-2 inline-flex items-center rounded-[2px] border-[1.5px] border-rose-deep/80 bg-card/92 px-2 py-1 font-mono text-[11px] leading-none font-bold tracking-[0.06em] text-rose-deep uppercase shadow-[0_2px_6px_-2px_rgba(45,22,15,0.25)] ring-1 ring-rose-deep/20 ring-inset ${tilt}`}
    >
      {priceLabel(price.priceCents)}
    </span>
  );
}

type FanSlot = {
  desktopPose: string;
  mobilePose: string;
  stampTilt: string;
  tape?: boolean;
};

const FAN_SLOTS: readonly FanSlot[] = [
  {
    desktopPose: "sm:-rotate-[8deg] sm:translate-y-6 sm:z-10",
    mobilePose: "max-sm:-rotate-[2.2deg]",
    stampTilt: "-rotate-[6deg]",
    tape: true,
  },
  {
    desktopPose: "sm:-rotate-[4.5deg] sm:translate-y-1 sm:z-20",
    mobilePose: "max-sm:rotate-[1.8deg]",
    stampTilt: "rotate-[5deg]",
  },
  {
    desktopPose: "sm:-rotate-[1.2deg] sm:-translate-y-2 sm:z-30",
    mobilePose: "max-sm:-rotate-[1.6deg]",
    stampTilt: "-rotate-[5deg]",
  },
  {
    desktopPose: "sm:rotate-[1.8deg] sm:-translate-y-1.5 sm:z-20",
    mobilePose: "max-sm:rotate-[1.8deg]",
    stampTilt: "rotate-[5deg]",
  },
  {
    desktopPose: "sm:rotate-[5deg] sm:translate-y-1.5 sm:z-10",
    mobilePose: "max-sm:-rotate-[2deg]",
    stampTilt: "-rotate-[6deg]",
  },
  {
    desktopPose: "sm:rotate-[8deg] sm:translate-y-6 sm:z-10",
    mobilePose: "max-sm:rotate-[2deg]",
    stampTilt: "rotate-[6deg]",
  },
];

type PreviewPostcard = {
  id: string;
  name: string;
  edition: string;
  src: string;
  alt: string;
  price: ThemePrice | "free";
};

export function Hero({ prices }: { prices: LandingThemePrices }) {
  const loveNotesPrice = prices["love-notes"];
  const valentineKittenPrice = prices["valentine-kitten"];
  const sweetFilePrice = prices["sweet-file"];
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;

  const previewCards: PreviewPostcard[] = [
    ...(loveNotesPrice !== undefined
      ? [
          {
            id: "love-notes",
            name: "Love Notes",
            edition: "valentine",
            src: "/themes/love-notes.png",
            alt: "the Love Notes Theme: a burgundy wax-sealed Valentine love letter",
            price: loveNotesPrice,
          },
        ]
      : []),
    ...(valentineKittenPrice !== undefined
      ? [
          {
            id: "valentine-kitten",
            name: "Valentine Kitten",
            edition: "valentine",
            src: "/themes/valentine-kitten.png",
            alt: "the Valentine Kitten Theme: a blush cupid kitten Valentine invite",
            price: valentineKittenPrice,
          },
        ]
      : []),
    ...(sweetFilePrice !== undefined
      ? [
          {
            id: "sweet-file",
            name: "Sweet File",
            edition: "folder",
            src: "/themes/sweet-file.png",
            alt: "the Sweet File Theme: butter-yellow and slate-blue patisserie stationery folders",
            price: sweetFilePrice,
          },
        ]
      : []),
    ...(envelopePrice !== undefined
      ? [
          {
            id: "envelope",
            name: "Envelope",
            edition: "letter",
            src: "/landing/envelope-card.png",
            alt: "the Envelope Theme: a sealed envelope that opens into a letter",
            price: envelopePrice,
          },
        ]
      : []),
    ...(binderPrice !== undefined
      ? [
          {
            id: "binder",
            name: "Binder",
            edition: "chapters",
            src: "/landing/binder-card.png",
            alt: "the Binder Theme: a tabbed notebook for a multi-stop day",
            price: binderPrice,
          },
        ]
      : []),
    {
      id: "kitten-soft",
      name: "Kitten Soft",
      edition: "classic",
      src: "/landing/step-ask.png",
      alt: "the Kitten Soft Theme",
      price: "free",
    },
  ];

  const heroDemoHref =
    loveNotesPrice !== undefined
      ? "/demo?theme=love-notes"
      : valentineKittenPrice !== undefined
        ? "/demo?theme=valentine-kitten"
        : "/demo";

  return (
    <section className="relative mx-auto max-w-6xl px-5 sm:px-8">
      <HeroMotion>
        <div className="relative pt-8 pb-4 sm:pt-12">
          <DoodleArc />
          <div className="relative mx-auto max-w-[560px] text-center">
            <div className="mb-3.5 flex justify-center sm:mb-4">
              <Link
                href="/valentine"
                className="group inline-flex items-center gap-2 border-b border-dashed border-rose-deep/50 pb-1 font-mono text-[11px] tracking-[0.14em] text-rose-deep uppercase transition-colors hover:border-rose-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose"
              >
                <Heart className="size-3 shrink-0 fill-rose/20 text-rose-deep" strokeWidth={2.2} />
                <span>Feb 14 · Valentine&apos;s edition</span>
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </div>

            <h1 className="font-display text-[clamp(30px,4.1vw,46px)] leading-[1.14] tracking-[-0.01em] text-balance text-ink">
              <span data-hero-line="" className="block">
                Send an invite they&apos;ll say yes to.
              </span>
              <span data-hero-line="" className="mt-1 block text-muted max-sm:mt-2.5 max-sm:text-[20px] max-sm:leading-snug">
                One link with your question and the plan. Their answer lands in your Telegram.
              </span>
            </h1>

            <div data-hero-cta="" className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
              <span data-burst="">
                <InkButton href="/dashboard/invites/new" {...trackClick("make_invite_clicked", { location: CtaLocation.Hero })}>
                  Make an invite
                </InkButton>
              </span>
              <Link href={heroDemoHref} className={buttonClass("secondary", "md", "px-5")}>
                Try the demo
              </Link>
            </div>

            {/* What a visitor needs to know before clicking: it's free, you need Telegram, they don't need anything. */}
            <p data-hero-cta="" className="mt-3.5 text-[13px] leading-relaxed text-balance text-muted">
              <span className="whitespace-nowrap">Free to start ·</span>{" "}
              <span className="whitespace-nowrap">you log in with Telegram ·</span>{" "}
              <span className="whitespace-nowrap">they don&apos;t need an account</span>
            </p>
          </div>

          {/* Fanned-out stationery tabletop deck: horizontal scroll-snap fan on phones, overlapping hand-fanned postcards on desktop */}
          <div className="relative mx-auto mt-6 max-w-5xl sm:mt-8">
            <div
              role="list"
              aria-label="Theme postcard previews"
              className="-mx-5 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-8 pt-6 pb-8 no-scrollbar sm:mx-0 sm:justify-center sm:gap-0 sm:overflow-visible sm:px-2 sm:pt-7 sm:pb-10"
            >
              {previewCards.map((card, idx) => {
                const slot = FAN_SLOTS[idx % FAN_SLOTS.length]!;
                const printNumber = `0${idx + 1}`;
                return (
                  <div
                    key={card.id}
                    role="listitem"
                    className={`shrink-0 snap-center sm:-ml-8 sm:first:ml-0 md:-ml-9 lg:-ml-8 ${slot.desktopPose} ${slot.mobilePose} transition-[transform,z-index] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:hover:z-50 sm:hover:-translate-y-7 sm:hover:scale-[1.05] sm:hover:rotate-0 sm:focus-within:z-50 sm:focus-within:-translate-y-7 sm:focus-within:scale-[1.05] sm:focus-within:rotate-0`}
                  >
                    <Link
                      href={`/demo?theme=${card.id}`}
                      data-fan-card=""
                      className="group relative block w-[228px] rounded-[3px] border border-ink/15 bg-card p-2.5 pb-3.5 shadow-[0_18px_32px_-16px_rgba(48,24,16,0.42),0_4px_10px_-4px_rgba(48,24,16,0.16)] transition-shadow duration-300 hover:shadow-[0_28px_46px_-18px_rgba(48,24,16,0.55),0_8px_16px_-6px_rgba(48,24,16,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose sm:w-[132px] md:w-[154px] lg:w-[186px]"
                    >
                      {slot.tape && <Tape className="-top-2.5 left-4 h-5 w-14 -rotate-[12deg]" />}
                      <span className="relative block aspect-[4/4.2] overflow-hidden border border-ink/10 bg-surface">
                        <Image
                          src={card.src}
                          alt={card.alt}
                          fill
                          priority={idx < 2}
                          sizes="(max-width: 640px) 228px, 228px"
                          className="object-cover object-[50%_28%] transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        <RubberPriceStamp price={card.price} tilt={slot.stampTilt} />
                      </span>
                      <span className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5 font-mono text-[12px] text-ink">
                        <span className="min-w-0 truncate">
                          <span aria-hidden="true" className="mr-1.5 text-[10.5px] text-faint">
                            {printNumber}
                          </span>
                          {card.name}
                        </span>
                        <span className="shrink-0 text-[10.5px] tracking-[0.06em] text-muted uppercase transition-colors group-hover:text-rose-deep">
                          {card.edition} →
                        </span>
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
            <p className="-mt-1 text-center font-mono text-[11px] text-muted">
              <span className="sm:hidden">swipe the stack · </span>
              tap any postcard to open a live demo
            </p>
          </div>
        </div>

        {/* Baseline with a few flowers and a sealed invite, like a doodle along the bottom of a notebook */}
        <div className="relative mt-6 flex items-end justify-between px-[8%]" aria-hidden="true">
          <div data-doodles="" className="flex items-end gap-1.5">
            <Flower fill="var(--color-sun)" className="w-9 text-ink sm:w-10" />
            <Leaf fill="var(--color-sage)" className="mb-1 w-6 -rotate-12 text-ink sm:w-7" />
            <Flower fill="var(--color-sky)" className="w-7 text-ink sm:w-8" />
          </div>
          <div className="mb-1 flex items-end gap-2">
            <Heart className="mb-5 size-4 -rotate-12 text-rose" />
            <span data-hero-envelope="" data-burst="" data-burst-jump="" className="pointer-events-auto inline-block">
              <Envelope className="w-14 rotate-[-8deg] text-ink sm:w-16" />
            </span>
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-ink" />
        </div>
      </HeroMotion>
    </section>
  );
}
