import Link from "next/link";
import type { ReactNode } from "react";
import { Heart, Smiley, Sparkle } from "@/components/shared/doodles";
import { Tape } from "@/components/shared/studio";
import { SalePrice } from "@/components/shared/ui";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { formatUsd, isOnSale, percentOff, type ThemePrice } from "@/lib/format";
import type { LandingThemePrices } from "../server/theme-prices";
import { PricingMotion } from "./pricing-motion";

/** Zig-zag paper edge along the bottom of a receipt. */
function ZigZag() {
  const teeth = 28;
  const d = Array.from({ length: teeth }, (_, i) => `L${((i + 0.5) / teeth) * 100},8 L${((i + 1) / teeth) * 100},0`).join(" ");
  return (
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" className="absolute top-full left-0 h-2.5 w-full text-card">
      <path d={`M0,0 ${d} Z`} fill="currentColor" />
    </svg>
  );
}

function Line({ item, price, strong }: { item: string; price: ReactNode; strong?: boolean }) {
  return (
    <li className={`flex items-baseline gap-2 ${strong ? "text-[15px] font-bold" : ""}`}>
      <span>{item}</span>
      <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-ink/40" />
      <span className="shrink-0">{price}</span>
    </li>
  );
}

function Receipt({
  title,
  number,
  stamp,
  tapeClass,
  children,
  className,
}: {
  title: string;
  number: string;
  stamp?: string;
  tapeClass: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative w-full max-w-[340px] ${className ?? ""}`}>
      <Tape data-pop="" className={`z-10 ${tapeClass}`} />
      <div
        data-receipt=""
        className="relative border-x border-t border-ink/10 bg-card px-6 pt-7 pb-8 font-mono text-[13.5px] text-ink shadow-[0_18px_30px_-18px_rgba(60,30,20,0.45)]"
      >
        {stamp && (
          <span className="pointer-events-none absolute top-4 right-4 rotate-[8deg] rounded-[2px] border-[1.5px] border-rose-deep/85 bg-card/90 px-2 py-0.5 text-[10.5px] font-bold tracking-[0.14em] text-rose-deep uppercase ring-1 ring-rose-deep/20 ring-inset">
            {stamp}
          </span>
        )}
        <p className="text-center text-[10px] tracking-[0.2em] text-faint uppercase">sayyesly press</p>
        <p className="mt-1 text-center tracking-[0.18em] uppercase">{title}</p>
        <p className="mt-1 text-center text-[11.5px] text-muted">no. {number}</p>
        <p aria-hidden="true" className="my-4 overflow-hidden text-ink/40 whitespace-nowrap">
          - - - - - - - - - - - - - - - - - - - - - - - -
        </p>
        {children}
        <ZigZag />
      </div>
    </div>
  );
}

const PAID_THEME_LABELS: Array<{ id: "love-notes" | "valentine-kitten" | "envelope" | "binder"; label: string }> = [
  { id: "love-notes", label: "love notes" },
  { id: "valentine-kitten", label: "valentine kitten" },
  { id: "envelope", label: "envelope" },
  { id: "binder", label: "binder" },
];

export function Pricing({ prices }: { prices: LandingThemePrices }) {
  const paidThemes = PAID_THEME_LABELS.flatMap(({ id, label }) => {
    const price = prices[id];
    return price !== undefined ? [{ id, label, price }] : [];
  });
  const samplePaid: ThemePrice | undefined = paidThemes[0]?.price;
  const sale = samplePaid && isOnSale(samplePaid) ? samplePaid : null;
  const free = samplePaid?.priceCents === 0;
  const lowestPaidCents = paidThemes.length > 0 ? Math.min(...paidThemes.map((t) => t.price.priceCents)) : 0;
  const samePrice = paidThemes.every((t) => t.price.priceCents === lowestPaidCents);
  const demoHref =
    prices["love-notes"] !== undefined
      ? "/demo?theme=love-notes"
      : prices["valentine-kitten"] !== undefined
        ? "/demo?theme=valentine-kitten"
        : "/demo?theme=envelope";

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative mx-auto mt-28 max-w-6xl scroll-mt-24 px-5 sm:mt-36 sm:px-8">
      <div className="text-center">
        <h2 id="pricing-title" className="font-display text-[clamp(30px,4vw,44px)] leading-tight text-ink">
          What it costs
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">
          {free
            ? "Asking is free, and for now so is every Theme: the discount is already on the receipt."
            : sale
              ? `Asking is free. Paid Themes are ${percentOff(sale)}% off right now — one-time buy per Theme, no subscription.`
              : "Asking is free. If you want a different look, a Theme is a one-time buy, no subscription."}
        </p>
      </div>

      <PricingMotion>
        <div className="relative mt-14 flex flex-col items-center gap-14 md:flex-row md:items-start md:justify-center md:gap-12">
          <Receipt
            title="Everything you need"
            number="0001"
            tapeClass="-top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-[3deg]"
            className="-rotate-[1.5deg]"
          >
            <ul className="space-y-2">
              <Line item="invites" price="unlimited" />
              <Line item="plan, photos, calendar" price="free" />
              <Line item="your song ♪" price="free" />
              <Line item="answers on telegram" price="free" />
              <Line item="group chat pings" price="free" />
              <Line item="kitten soft theme" price="$0.00" />
            </ul>
            <p aria-hidden="true" className="my-4 overflow-hidden text-ink/40 whitespace-nowrap">
              - - - - - - - - - - - - - - - - - - - - - - - -
            </p>
            <ul>
              <Line item="TOTAL" price="$0.00" strong />
            </ul>
            <p className="mt-4 text-center text-[12px] text-muted">no card. they don&apos;t need an account.</p>
            <Link
              href="/dashboard/invites/new"
              {...trackClick("make_invite_clicked", { location: CtaLocation.Pricing })}
              className="mt-5 block rounded-[3px] border-[1.5px] border-ink py-2 text-center text-[12.5px] tracking-[0.08em] uppercase transition hover:bg-ink hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
            >
              Make an invite
            </Link>
          </Receipt>

          {paidThemes.length > 0 && samplePaid !== undefined && (
            <Receipt
              title="Paid themes"
              number="0002"
              {...(sale ? { stamp: `${percentOff(sale)}% off` } : {})}
              tapeClass="-top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[4deg]"
              className="rotate-[1.2deg] md:mt-10"
            >
              <ul className="space-y-2">
                {paidThemes.map(({ id, label, price }) => (
                  <Line
                    key={id}
                    item={label}
                    price={<SalePrice price={price} {...(isOnSale(price) ? { className: "font-bold text-rose-deep" } : {})} />}
                  />
                ))}
                <Line item="everything on no. 0001" price="free" />
              </ul>
              <p aria-hidden="true" className="my-4 overflow-hidden text-ink/40 whitespace-nowrap">
                - - - - - - - - - - - - - - - - - - - - - - - -
              </p>
              <ul>
                <Line
                  item={samePrice ? "PER THEME, ONCE" : "FROM, PER THEME"}
                  price={
                    sale && samePrice ? (
                      <span className="inline-flex items-baseline gap-1.5">
                        <span className="sr-only">was</span>
                        <s className="text-[12.5px] font-normal text-muted">{formatUsd(sale.regularPriceCents)}</s>
                        <span className="sr-only">, now</span>
                        <span className="text-rose-deep">{formatUsd(lowestPaidCents)}</span>
                      </span>
                    ) : (
                      formatUsd(lowestPaidCents)
                    )
                  }
                  strong
                />
              </ul>
              {/* Free for now isn't owning it: once the sale ends it's a buy again. */}
              <p className="mt-4 text-center text-[12px] text-muted">
                {free ? "free while the discount lasts." : "yours for every invite after that."}
              </p>
              {!free && (
                <>
                  <p aria-hidden="true" className="my-4 overflow-hidden text-ink/40 whitespace-nowrap">
                    - - - - - - - - - - - - - - - - - - - - - - - -
                  </p>
                  <p className="text-[12px] leading-relaxed">
                    PAID WITH: KHQR
                    <br />
                    <span className="text-muted">scan with any KHQR banking app. the theme unlocks the moment it&apos;s paid.</span>
                  </p>
                </>
              )}
              <Link
                href={demoHref}
                className="mt-5 block rounded-[3px] border-[1.5px] border-ink py-2 text-center text-[12.5px] tracking-[0.08em] uppercase transition hover:bg-ink hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
              >
                Try the demo
              </Link>
            </Receipt>
          )}

          <Smiley aria-hidden data-pop="" className="absolute top-2 left-[14%] size-10 -rotate-12 max-lg:hidden" />
          <Sparkle aria-hidden data-pop="" className="absolute right-[14%] bottom-10 size-7 text-ink max-lg:hidden" />
          <Heart aria-hidden data-pop="" className="absolute top-24 right-[18%] size-6 text-rose max-lg:hidden" />
        </div>
      </PricingMotion>
    </section>
  );
}
