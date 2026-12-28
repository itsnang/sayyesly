"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass, cx, PageHeading, Stamp } from "@/components/shared/ui";
import { BundleId } from "@/lib/bundles";
import { formatUsd } from "@/lib/format";
import { LocaleToggle, useLocale, type Dictionary } from "@/lib/i18n";
import { PurchaseTargetKind } from "../hooks/use-theme-purchase";
import type { BundleForSale, ThemeForSale } from "../types";
import { BuyThemeDialog } from "./checkout";

export type ThemeForShop = ThemeForSale & { thumbnail: string };

export type BundleForShop = BundleForSale & {
  includedThemes: Array<{ id: string; name: string; thumbnail: string }>;
};

type BuyingState =
  | { kind: typeof PurchaseTargetKind.Theme; theme: ThemeForShop }
  | { kind: typeof PurchaseTargetKind.Bundle; bundle: BundleForShop; displayName: string };

function bundleCopy(id: BundleId, pricing: Dictionary["pricing"]) {
  if (id === BundleId.ValentineTrio) {
    return {
      name: pricing.valentineTrioName,
      badge: pricing.valentineTrioBadge,
      desc: pricing.valentineTrioDesc,
      approxKhr: pricing.approxKhrTrio,
      tone: "rose" as const,
    };
  }
  return {
    name: pricing.allThemesPassName,
    badge: pricing.allThemesPassBadge,
    desc: pricing.allThemesPassDesc,
    approxKhr: pricing.approxKhrAll,
    tone: "ink" as const,
  };
}

export function ThemeShop({
  themes,
  bundles = [],
}: {
  themes: ThemeForShop[];
  bundles?: BundleForShop[];
}) {
  const { isKhmer, t } = useLocale();
  const [buying, setBuying] = useState<BuyingState | null>(null);
  const khmerText = isKhmer ? "font-[family-name:var(--font-khmer)]" : "";

  return (
    <div className={khmerText}>
      <PageHeading
        eyebrow={
          <span className={cx(isKhmer && "font-[family-name:var(--font-khmer)] tracking-normal normal-case")}>
            {t.pricing.oneTimeNoSub}
          </span>
        }
        title={t.nav.themes}
        description={t.pricing.subtitle}
        action={<LocaleToggle size="compact" />}
      />

      {/* Multi-theme Bundles */}
      {bundles.length > 0 && (
        <section aria-labelledby="bundles-heading" className="mb-10">
          <h2
            id="bundles-heading"
            className={cx(
              "mb-4 text-[13px] font-semibold text-muted",
              isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono tracking-[0.08em] uppercase",
            )}
          >
            {t.pricing.bundlesHeading}
          </h2>
          <div className={cx("grid gap-4", bundles.length > 1 ? "grid-cols-1 md:grid-cols-2" : "max-w-xl grid-cols-1")}>
            {bundles.map((bundle) => {
              const copy = bundleCopy(bundle.id, t.pricing);
              return (
                <article
                  key={bundle.id}
                  className={cx(
                    "flex flex-col justify-between rounded-[8px] border-[1.5px] bg-card p-4 sm:p-5",
                    bundle.seasonal ? "border-rose-deep/70 shadow-[3px_3px_0_rgba(148,29,44,0.16)]" : "border-ink shadow-[3px_3px_0_var(--color-ink)]",
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stamp tone={bundle.usable ? "green" : copy.tone} className={cx("bg-card", isKhmer && "tracking-normal normal-case")}>
                        {bundle.usable ? t.pricing.ownedLabel : copy.badge}
                      </Stamp>
                      <div className="text-right">
                        <span className="font-mono text-[18px] font-bold text-ink">{formatUsd(bundle.priceCents)}</span>
                        <span className="ml-1.5 text-[12px] text-muted">({copy.approxKhr})</span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-[18px] font-semibold text-ink">{copy.name}</h3>
                    <p className="mt-1 text-[13.5px] leading-snug text-muted">{copy.desc}</p>

                    {bundle.includedThemes.length > 0 && (
                      <ul className="mt-3.5 flex flex-wrap gap-2">
                        {bundle.includedThemes.map((item) => (
                          <li
                            key={item.id}
                            className="inline-flex items-center gap-1.5 rounded-[5px] border border-ink/15 bg-surface px-2 py-1 text-[12px] text-ink"
                          >
                            {item.thumbnail && (
                              <span className="relative block size-5 shrink-0 overflow-hidden rounded-[3px] border border-ink/20 bg-card">
                                <Image src={item.thumbnail} alt="" fill sizes="20px" className="object-cover object-[50%_30%]" />
                              </span>
                            )}
                            <span>{item.name}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-4 border-t border-ink/10 pt-3.5">
                    {bundle.usable ? (
                      <p className="text-[12.5px] font-medium text-emerald-800">{t.pricing.alreadyOwnedAll}</p>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[12px] text-muted">{t.pricing.oneTimeNoSub}</span>
                        <Button
                          size="sm"
                          onClick={() => setBuying({ kind: PurchaseTargetKind.Bundle, bundle, displayName: copy.name })}
                        >
                          {t.pricing.unlockBundleCta} · {formatUsd(bundle.priceCents)}
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Single Themes Grid — honest $0.99 (~4,000 KHR), zero fake crossed-out $1.99 */}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {themes.map((theme) => (
          <li key={theme.id} className="flex flex-col rounded-[8px] border-[1.5px] border-ink bg-card p-2">
            <span className="relative block aspect-[4/5] overflow-hidden rounded-[4px] border-[1.5px] border-ink bg-surface">
              {theme.thumbnail && <Image src={theme.thumbnail} alt="" fill sizes="240px" className="object-cover object-[50%_32%]" />}
              {theme.usable && (
                <Stamp
                  tone={theme.priceCents === 0 ? "ink" : "green"}
                  className={cx("absolute top-2 left-2 bg-card", isKhmer && "tracking-normal normal-case")}
                >
                  {theme.priceCents === 0 ? t.pricing.free : t.pricing.ownedLabel}
                </Stamp>
              )}
            </span>
            <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
              <span className="truncate text-[15px] font-medium text-ink">{theme.name}</span>
              {!theme.usable && (
                <span className="shrink-0 font-mono text-[13px] font-bold text-ink">{formatUsd(theme.priceCents)}</span>
              )}
            </div>
            {!theme.usable && theme.priceCents > 0 && (
              <p className="mt-0.5 px-1 text-[11.5px] text-muted">
                {theme.priceCents === 99 ? `${t.pricing.approxKhrSingle} · ` : ""}
                {t.pricing.oneTimeNoSub}
              </p>
            )}
            <div className="mt-auto grid gap-1.5 px-1 pt-3 pb-1">
              {!theme.usable && (
                <Button size="sm" onClick={() => setBuying({ kind: PurchaseTargetKind.Theme, theme })}>
                  {t.pricing.buyForPrefix} {formatUsd(theme.priceCents)}
                </Button>
              )}
              <Link href={`/demo?theme=${encodeURIComponent(theme.id)}`} target="_blank" className={buttonClass("secondary", "sm")}>
                {t.pricing.tryItLink}
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {/* Honest Cambodia KHQR region notice & No-Risk Date Guarantee */}
      <aside className="mt-10 grid gap-4 rounded-[8px] border border-ink/20 bg-surface p-4 sm:grid-cols-2 sm:p-5">
        <div>
          <p className="text-[13.5px] font-semibold text-ink">{t.geoNotice.title}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{t.geoNotice.body}</p>
        </div>
        <div className="border-t border-ink/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13.5px] font-semibold text-ink">{t.guarantee.badge}</p>
            <Link href="/refunds" className="text-[12px] text-ink underline underline-offset-4 hover:text-rose-deep">
              {isKhmer ? "គោលការណ៍សងប្រាក់ ↗" : "Refund policy ↗"}
            </Link>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            {t.guarantee.unopenedRule} {t.guarantee.brokenMagicRule}
          </p>
        </div>
      </aside>

      {buying && buying.kind === PurchaseTargetKind.Theme && (
        <BuyThemeDialog key={`theme:${buying.theme.id}`} theme={buying.theme} onClose={() => setBuying(null)} />
      )}
      {buying && buying.kind === PurchaseTargetKind.Bundle && (
        <BuyThemeDialog
          key={`bundle:${buying.bundle.id}`}
          bundle={{
            id: buying.bundle.id,
            name: buying.displayName,
            priceCents: buying.bundle.priceCents,
            themeNames: buying.bundle.includedThemes.map((item) => item.name),
          }}
          onClose={() => setBuying(null)}
        />
      )}
    </div>
  );
}
