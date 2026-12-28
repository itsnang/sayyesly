"use client";

import { cx } from "@/components/shared/ui";
import { Locale } from "./locale";
import { useLocale } from "./provider";

/**
 * Compact `EN | ខ្មែរ` language pill. Writes the `sayyesly_locale` cookie and
 * updates `LocaleProvider` immediately without changing the current route URL.
 */
export function LocaleToggle({
  className,
  size = "default",
}: {
  className?: string;
  size?: "default" | "compact";
}) {
  const { locale, setLocale, t } = useLocale();
  const compact = size === "compact";

  return (
    <div
      role="group"
      aria-label={t.nav.languageAria}
      className={cx(
        "inline-flex shrink-0 items-center rounded-full border border-ink/20 bg-card/85 p-0.5 text-ink",
        className,
      )}
    >
      <button
        type="button"
        aria-pressed={locale === Locale.En}
        onClick={() => setLocale(Locale.En)}
        className={cx(
          "cursor-pointer rounded-full font-mono leading-none font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
          compact ? "px-2 py-1 text-[10.5px]" : "px-2 py-1 text-[11px] sm:px-2.5",
          locale === Locale.En ? "bg-ink text-canvas" : "text-muted hover:text-ink",
        )}
      >
        EN
      </button>
      <button
        type="button"
        lang="km"
        aria-pressed={locale === Locale.Km}
        onClick={() => setLocale(Locale.Km)}
        className={cx(
          "cursor-pointer rounded-full font-[family-name:var(--font-khmer)] leading-none font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
          compact ? "px-2 py-1 text-[11px]" : "px-2 py-1 text-[11.5px] sm:px-2.5",
          locale === Locale.Km ? "bg-ink text-canvas" : "text-muted hover:text-ink",
        )}
      >
        ខ្មែរ
      </button>
    </div>
  );
}
