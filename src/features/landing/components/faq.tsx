import { cx } from "@/components/shared/ui";
import { DICTIONARY, Locale, LocaleSwitch } from "@/lib/i18n";
import { FaqMotion } from "./closing-motion";

/** English FAQ items kept as a server-readable export for structured JSON-LD in `src/app/page.tsx`. */
export const FAQ_QUESTIONS = DICTIONARY.en.faq.items;

function FaqSection({ locale }: { locale: Locale }) {
  const isKhmer = locale === Locale.Km;
  const copy = DICTIONARY[locale].faq;

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={cx("mx-auto mt-24 max-w-3xl scroll-mt-24 px-5 sm:px-8", isKhmer && "font-[family-name:var(--font-khmer)]")}
    >
      <h2
        id="faq-title"
        className={cx(
          "text-center text-ink",
          isKhmer
            ? "font-[family-name:var(--font-khmer)] text-[clamp(24px,3.4vw,34px)] leading-[1.35] font-semibold"
            : "font-display text-[clamp(28px,3.6vw,40px)]",
        )}
      >
        {copy.heading}
      </h2>
      <FaqMotion>
        <div className="mt-10 border-t-[1.5px] border-ink">
          {copy.items.map(({ q, a }) => (
            <details key={q} className="group border-b border-ink/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16.5px] leading-snug text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="shrink-0 font-mono text-[20px] leading-none text-ink transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div data-answer="" className="overflow-hidden">
                <p className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-muted">{a}</p>
              </div>
            </details>
          ))}
        </div>
      </FaqMotion>
    </section>
  );
}

export function Faq() {
  return <LocaleSwitch en={<FaqSection locale={Locale.En} />} km={<FaqSection locale={Locale.Km} />} />;
}
