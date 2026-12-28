import Link from "next/link";
import type { ReactNode } from "react";
import { Heart, Smiley, Sparkle } from "@/components/shared/doodles";
import { Tape } from "@/components/shared/studio";
import { cx } from "@/components/shared/ui";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { BundleId, listActiveBundles, type BundleDefinition } from "@/lib/bundles";
import { formatUsd } from "@/lib/format";
import { DICTIONARY, Locale, LocaleSwitch } from "@/lib/i18n";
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
  tapeClass,
  isKhmer,
  children,
  className,
}: {
  title: string;
  number: string;
  tapeClass: string;
  isKhmer: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative w-full max-w-[356px] ${className ?? ""}`}>
      <Tape data-pop="" className={`z-10 ${tapeClass}`} />
      <div
        data-receipt=""
        className={cx(
          "relative border-x border-t border-ink/10 bg-card px-6 pt-7 pb-8 text-[13.5px] text-ink shadow-[0_18px_30px_-18px_rgba(60,30,20,0.45)]",
          isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono",
        )}
      >
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-faint uppercase">sayyesly press</p>
        <p
          className={cx(
            "mt-1 text-center font-semibold",
            isKhmer ? "text-[14px] tracking-normal normal-case" : "tracking-[0.18em] uppercase",
          )}
        >
          {title}
        </p>
        <p className="mt-1 text-center font-mono text-[11.5px] text-muted">no. {number}</p>
        <p aria-hidden="true" className="my-4 overflow-hidden font-mono text-ink/40 whitespace-nowrap">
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

function PricingContent({
  locale,
  prices,
  activeBundles,
}: {
  locale: Locale;
  prices: LandingThemePrices;
  activeBundles: readonly BundleDefinition[];
}) {
  const isKhmer = locale === Locale.Km;
  const t = DICTIONARY[locale];

  const paidThemes = PAID_THEME_LABELS.flatMap(({ id, label }) => {
    const price = prices[id];
    return price !== undefined ? [{ id, label, price }] : [];
  });
  const singlePriceCents = paidThemes[0]?.price.priceCents ?? 99;
  const demoHref =
    prices["love-notes"] !== undefined
      ? "/demo?theme=love-notes"
      : prices["valentine-kitten"] !== undefined
        ? "/demo?theme=valentine-kitten"
        : "/demo?theme=envelope";

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className={cx(
        "relative mx-auto mt-28 max-w-6xl scroll-mt-24 px-5 sm:mt-36 sm:px-8",
        isKhmer && "font-[family-name:var(--font-khmer)]",
      )}
    >
      <div className="text-center">
        <h2
          id="pricing-title"
          className={cx(
            "text-ink",
            isKhmer
              ? "font-[family-name:var(--font-khmer)] text-[clamp(26px,3.8vw,38px)] leading-[1.32] font-semibold"
              : "font-display text-[clamp(30px,4vw,44px)] leading-tight",
          )}
        >
          {t.pricing.heading}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{t.pricing.subtitle}</p>
      </div>

      <PricingMotion>
        <div className="relative mt-14 flex flex-col items-center gap-14 md:flex-row md:items-start md:justify-center md:gap-12">
          {/* Free Receipt */}
          <Receipt
            title={t.pricing.freeReceiptTitle}
            number="0001"
            isKhmer={isKhmer}
            tapeClass="-top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-[3deg]"
            className="-rotate-[1.5deg]"
          >
            <ul className="space-y-2">
              <Line item={t.pricing.freeLineInvites} price={t.pricing.unlimited} />
              <Line item={t.pricing.freeLineRunawayNo} price={t.pricing.free} />
              <Line item={t.pricing.freeLineCalendar} price={t.pricing.free} />
              <Line item={t.pricing.freeLineTelegram} price={t.pricing.free} />
              <Line item={t.pricing.freeLineGroupPings} price={t.pricing.free} />
              <Line item={t.pricing.freeLineKittenSoft} price={<span className="font-mono">$0.00</span>} />
            </ul>
            <p aria-hidden="true" className="my-4 overflow-hidden font-mono text-ink/40 whitespace-nowrap">
              - - - - - - - - - - - - - - - - - - - - - - - -
            </p>
            <ul>
              <Line item={t.pricing.total} price={<span className="font-mono">$0.00</span>} strong />
            </ul>
            <p className="mt-4 text-center text-[12px] text-muted">{t.pricing.noCardNote}</p>
            <Link
              href="/dashboard/invites/new"
              {...trackClick("make_invite_clicked", { location: CtaLocation.Pricing })}
              className={cx(
                "mt-5 block rounded-[3px] border-[1.5px] border-ink py-2 text-center text-[12.5px] transition hover:bg-ink hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
                isKhmer ? "font-medium tracking-normal normal-case" : "tracking-[0.08em] uppercase",
              )}
            >
              {t.pricing.makeInviteCta}
            </Link>
          </Receipt>

          {/* Honest $0.99 Single Paid Themes Receipt */}
          {paidThemes.length > 0 && (
            <Receipt
              title={t.pricing.paidReceiptTitle}
              number="0002"
              isKhmer={isKhmer}
              tapeClass="-top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[4deg]"
              className="rotate-[1.2deg] md:mt-10"
            >
              <ul className="space-y-2">
                {paidThemes.map(({ id, label, price }) => (
                  <Line key={id} item={label} price={<span className="font-mono">{formatUsd(price.priceCents)}</span>} />
                ))}
                <Line item={t.pricing.paidPerkPhotos} price={t.pricing.included} />
                <Line item={t.pricing.paidPerkSong} price={t.pricing.included} />
                <Line item={t.pricing.paidPerkStoryCard} price={t.pricing.included} />
                <Line item={t.pricing.paidPerkEverythingFree} price={t.pricing.included} />
              </ul>
              <p aria-hidden="true" className="my-4 overflow-hidden font-mono text-ink/40 whitespace-nowrap">
                - - - - - - - - - - - - - - - - - - - - - - - -
              </p>
              <ul>
                <Line
                  item={t.pricing.perThemeOnce}
                  price={<span className="font-mono">{formatUsd(singlePriceCents)}</span>}
                  strong
                />
              </ul>
              <p className="mt-3 text-center text-[12px] text-muted">
                {t.pricing.approxKhrSingle} · {t.pricing.oneTimeNoSub}
                <br />
                {t.pricing.yoursForever}
              </p>
              <div className="mt-5 grid gap-2">
                <Link
                  href="/dashboard/themes"
                  className={cx(
                    "block rounded-[3px] border-[1.5px] border-ink bg-ink py-2 text-center text-[12.5px] text-canvas transition hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
                    isKhmer ? "font-medium tracking-normal normal-case" : "tracking-[0.08em] uppercase",
                  )}
                >
                  {isKhmer ? "បើកប្រើរចនាប័ទ្ម →" : "Unlock a theme →"}
                </Link>
                <Link
                  href={demoHref}
                  className={cx(
                    "block rounded-[3px] border-[1.5px] border-ink py-2 text-center text-[12.5px] transition hover:bg-ink hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
                    isKhmer ? "font-medium tracking-normal normal-case" : "tracking-[0.08em] uppercase",
                  )}
                >
                  {t.pricing.tryDemoCta}
                </Link>
              </div>
            </Receipt>
          )}

          <Smiley aria-hidden data-pop="" className="absolute top-2 left-[12%] size-10 -rotate-12 max-lg:hidden" />
          <Sparkle aria-hidden data-pop="" className="absolute right-[12%] bottom-10 size-7 text-ink max-lg:hidden" />
          <Heart aria-hidden data-pop="" className="absolute top-24 right-[16%] size-6 text-rose max-lg:hidden" />
        </div>
      </PricingMotion>

      {/* Multi-theme Bundles */}
      {activeBundles.length > 0 && (
        <div className="mx-auto mt-16 max-w-3xl">
          <p
            className={cx(
              "text-center text-[12px] font-semibold text-muted",
              isKhmer ? "text-[13.5px]" : "font-mono tracking-[0.14em] uppercase",
            )}
          >
            {t.pricing.bundlesHeading}
          </p>
          <div className={cx("mt-5 grid gap-5", activeBundles.length > 1 ? "sm:grid-cols-2" : "mx-auto max-w-md")}>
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
                    "flex flex-col justify-between rounded-[6px] border-[1.5px] bg-card p-5 shadow-[4px_4px_0_rgba(35,27,23,0.12)]",
                    isTrio ? "border-rose-deep/75" : "border-ink",
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cx(
                          "inline-flex rounded-[3px] border px-2 py-0.5 text-[11px] font-semibold",
                          isTrio ? "border-rose-deep text-rose-deep" : "border-ink text-ink",
                          isKhmer ? "tracking-normal normal-case" : "font-mono tracking-[0.06em] uppercase",
                        )}
                      >
                        {badge}
                      </span>
                      <p className="font-mono text-[19px] font-bold text-ink">
                        {formatUsd(bundle.priceCents)}{" "}
                        <span className="text-[12px] font-normal text-muted">({approxKhr})</span>
                      </p>
                    </div>
                    <h3 className="mt-3 text-[18px] font-semibold text-ink">{name}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{desc}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/10 pt-3.5">
                    <span className="text-[12px] text-muted">{t.pricing.oneTimeNoSub}</span>
                    <Link
                      href="/dashboard/themes"
                      className="inline-flex items-center justify-center rounded-[5px] border-[1.5px] border-ink bg-ink px-3.5 py-1.5 text-[12.5px] font-medium text-canvas transition hover:-translate-x-px hover:-translate-y-px hover:shadow-[2px_2px_0_var(--color-rose)]"
                    >
                      {t.pricing.unlockBundleCta} →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Honest Cambodia KHQR Region Notice + No-Risk Date Guarantee */}
      <div className="mx-auto mt-10 grid max-w-3xl gap-4 rounded-[6px] border border-ink/15 bg-surface/85 p-5 sm:grid-cols-2">
        <div>
          <p className="text-[13.5px] font-semibold text-ink">{t.geoNotice.title}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{t.geoNotice.body}</p>
        </div>
        <div className="border-t border-ink/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[13.5px] font-semibold text-ink">{t.guarantee.badge}</p>
            <Link href="/refunds" className="text-[12px] text-ink underline underline-offset-4 hover:text-rose-deep">
              {isKhmer ? "គោលការណ៍សងប្រាក់ ↗" : "Refunds ↗"}
            </Link>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            {t.guarantee.unopenedRule} {t.guarantee.brokenMagicRule}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Pricing({ prices }: { prices: LandingThemePrices }) {
  const activeBundles = listActiveBundles();
  return (
    <LocaleSwitch
      en={<PricingContent locale={Locale.En} prices={prices} activeBundles={activeBundles} />}
      km={<PricingContent locale={Locale.Km} prices={prices} activeBundles={activeBundles} />}
    />
  );
}
