import Image from "next/image";
import Link from "next/link";
import { Cloud, Envelope, Flower, Heart, Leaf, Loop, Petal, Sparkle, Spiral, Squiggle, Star } from "@/components/shared/doodles";
import { InkButton } from "@/components/shared/studio";
import { buttonClass, SalePrice } from "@/components/shared/ui";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { isOnSale, percentOff } from "@/lib/format";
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
      <Leaf fill="var(--color-sage)" className="absolute top-[1%] left-[34%] w-9 text-ink sm:top-[3%] sm:left-[38%] sm:w-10" />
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

export function Hero({ prices }: { prices: LandingThemePrices }) {
  const loveNotesPrice = prices["love-notes"];
  const christmasPrice = prices["christmas-cat"];
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;
  const previewCards = [
    ...(loveNotesPrice !== undefined
      ? [
          {
            id: "love-notes",
            name: "Love Notes",
            src: "/themes/love-notes.png",
            alt: "Love Notes Valentine invite theme preview",
            badge: isOnSale(loveNotesPrice) ? `${percentOff(loveNotesPrice)}% off` : "valentine",
            price: <SalePrice price={loveNotesPrice} />,
            tilt: "-rotate-2",
          },
        ]
      : []),
    ...(christmasPrice !== undefined
      ? [
          {
            id: "christmas-cat",
            name: "Christmas Cat",
            src: "/themes/christmas-cat.png",
            alt: "Christmas Cat invite theme preview",
            badge: isOnSale(christmasPrice) ? `${percentOff(christmasPrice)}% off` : "holiday",
            price: <SalePrice price={christmasPrice} />,
            tilt: "rotate-1",
          },
        ]
      : []),
    {
      id: "kitten-soft",
      name: "Kitten Soft",
      src: "/landing/step-ask.png",
      alt: "Kitten Soft invite theme preview",
      badge: "free",
      price: "Free",
      tilt: "-rotate-1",
    },
    ...(envelopePrice !== undefined
      ? [
          {
            id: "envelope",
            name: "Envelope",
            src: "/landing/envelope-card.png",
            alt: "Envelope invite theme preview",
            badge: isOnSale(envelopePrice) ? `${percentOff(envelopePrice)}% off` : undefined,
            price: <SalePrice price={envelopePrice} />,
            tilt: "rotate-1",
          },
        ]
      : []),
    ...(binderPrice !== undefined
      ? [
          {
            id: "binder",
            name: "Binder",
            src: "/landing/binder-card.png",
            alt: "Binder invite theme preview",
            badge: isOnSale(binderPrice) ? `${percentOff(binderPrice)}% off` : undefined,
            price: <SalePrice price={binderPrice} />,
            tilt: "-rotate-1",
          },
        ]
      : []),
  ];
  const heroDemoHref =
    loveNotesPrice !== undefined
      ? "/demo?theme=love-notes"
      : christmasPrice !== undefined
        ? "/demo?theme=christmas-cat"
        : "/demo";

  return (
    <section className="relative mx-auto max-w-6xl px-5 sm:px-8">
      <HeroMotion>
      <div className="relative pt-10 pb-4 sm:pt-14">
        <DoodleArc />
        <div className="relative mx-auto max-w-[560px] text-center">
          <h1 className="font-display text-[clamp(30px,4.1vw,46px)] leading-[1.14] tracking-[-0.01em] text-balance text-ink">
            <span data-hero-line="" className="block">Send an invite they&apos;ll say yes to.</span>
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
          <p data-hero-cta="" className="mt-3.5 text-[13px] leading-snug text-balance text-muted">
            <span className="whitespace-nowrap">Free to start ·</span> <span className="whitespace-nowrap">you log in with Telegram ·</span>{" "}
            <span className="whitespace-nowrap">they don&apos;t need an account</span>
          </p>
        </div>

        {/* Above-the-fold visual Theme preview cards so cold visitors see the product immediately on frame 0 */}
        <div className={`relative mx-auto mt-7 sm:mt-8 ${previewCards.length >= 5 ? "max-w-4xl" : "max-w-3xl"}`}>
          <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${previewCards.length >= 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}>
            {previewCards.map((card, idx) => (
              <Link
                key={card.id}
                href={`/demo?theme=${card.id}`}
                className={`group relative block rounded-[10px] border border-hairline bg-card p-2 shadow-[0_14px_24px_-16px_rgba(60,30,20,0.42)] transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${card.tilt}`}
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[6px] bg-surface sm:aspect-square">
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    priority={idx < 2}
                    sizes="(max-width: 640px) 44vw, 180px"
                    className="object-cover object-[50%_28%]"
                  />
                  {card.badge && (
                    <span className="absolute top-1.5 right-1.5 rounded-[4px] border border-rose/40 bg-card/90 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-rose uppercase">
                      {card.badge}
                    </span>
                  )}
                </span>
                <span className="mt-2 flex items-baseline justify-between gap-1 px-0.5 font-mono text-[11.5px] text-ink">
                  <span className="truncate">{card.name}</span>
                  <span className="shrink-0 text-[11px] text-muted">{card.price}</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-2.5 text-center font-mono text-[11px] text-muted">
            tap any Theme to open a live demo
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
