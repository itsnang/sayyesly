"use client";

import Link from "next/link";
import { Wordmark } from "@/components/shared/studio";
import { cx } from "@/components/shared/ui";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";
import { LocaleToggle, useLocale } from "@/lib/i18n";

export function SiteNav() {
  const { isKhmer, t } = useLocale();
  const khmerText = isKhmer ? "font-[family-name:var(--font-khmer)] tracking-normal" : "";

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-canvas/85 backdrop-blur-md">
      <div
        className={cx(
          "mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 text-[14px] sm:px-8 sm:py-4 lg:grid lg:grid-cols-[1fr_auto_1fr]",
          khmerText,
        )}
      >
        <nav aria-label={t.nav.sectionsAria} className="hidden gap-6 whitespace-nowrap text-muted lg:flex">
          <a href="#how" className="hover:text-ink">
            {t.nav.howItGoes}
          </a>
          <a href="#studio" className="hover:text-ink">
            {t.nav.studio}
          </a>
          <a href="#themes" className="hover:text-ink">
            {t.nav.themes}
          </a>
          <a href="#pricing" className="hover:text-ink">
            {t.nav.pricing}
          </a>
          <a href="#faq" className="hover:text-ink">
            {t.nav.faq}
          </a>
        </nav>
        <Link href="/" aria-label={t.nav.homeAria} className="shrink-0 lg:col-start-2 lg:justify-self-center">
          <Wordmark className="h-7 w-auto sm:h-10 lg:h-11" />
        </Link>
        <div className="flex items-center justify-end gap-2 whitespace-nowrap sm:gap-3.5 lg:col-start-3">
          <LocaleToggle size="compact" />
          <Link href="/login" className="inline-block py-2 text-muted hover:text-ink max-sm:text-[12px]">
            {t.nav.logIn}
          </Link>
          <Link
            href="/dashboard/invites/new"
            {...trackClick("make_invite_clicked", { location: CtaLocation.Nav })}
            className="rounded-[6px] border-[1.5px] border-ink px-4 py-1.5 text-ink transition hover:bg-ink hover:text-canvas max-sm:px-2.5 max-sm:text-[12px]"
          >
            {t.nav.makeInvite}
          </Link>
        </div>
      </div>
    </header>
  );
}
