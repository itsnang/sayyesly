import type { EnumValue } from "@/lib/enums";

/** Supported UI locales for the bilingual public funnel (English & Cambodian Khmer). */
export const Locale = {
  En: "en",
  Km: "km",
} as const;
export type Locale = EnumValue<typeof Locale>;

export const DEFAULT_LOCALE: Locale = Locale.En;
export const LOCALES: readonly Locale[] = [Locale.En, Locale.Km];
export const LOCALE_COOKIE_NAME = "sayyesly_locale";
export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Type guard for supported Locale values. */
export function isLocale(value: unknown): value is Locale {
  return value === Locale.En || value === Locale.Km;
}

/**
 * Safely parses any raw locale string (cookie value, header token, BCP-47 tag)
 * into a supported `Locale`, falling back to `en`.
 */
export function parseLocale(value: string | null | undefined): Locale {
  if (!value) return DEFAULT_LOCALE;
  const normalized = value.trim().toLowerCase();
  if (normalized === Locale.Km || normalized.startsWith("km-") || normalized.startsWith("km_")) {
    return Locale.Km;
  }
  return DEFAULT_LOCALE;
}

/** Extracts `sayyesly_locale` from a raw Cookie header or `document.cookie` string. */
export function parseLocaleFromCookieHeader(cookieHeader: string | null | undefined): Locale {
  if (!cookieHeader) return DEFAULT_LOCALE;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex <= 0) continue;
    const name = pair.slice(0, eqIndex).trim();
    if (name !== LOCALE_COOKIE_NAME) continue;
    const rawValue = pair.slice(eqIndex + 1).trim();
    try {
      return parseLocale(decodeURIComponent(rawValue));
    } catch {
      return parseLocale(rawValue);
    }
  }
  return DEFAULT_LOCALE;
}

/** Builds a browser `document.cookie` assignment string for persisting the chosen locale. */
export function buildLocaleCookieString(locale: Locale, options?: { secure?: boolean }): string {
  const base = `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  return options?.secure ? `${base}; Secure` : base;
}
