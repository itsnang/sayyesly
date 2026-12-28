"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DICTIONARY, type Dictionary } from "./dictionary";
import { DEFAULT_LOCALE, Locale, buildLocaleCookieString } from "./locale";

export type LocaleContextValue = {
  locale: Locale;
  isKhmer: boolean;
  setLocale: (next: Locale) => void;
  t: Dictionary;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  isKhmer: false,
  setLocale: () => {},
  t: DICTIONARY[DEFAULT_LOCALE],
});

/**
 * Provides the active `Locale` (`en` | `km`) hydrated from the server cookie so
 * SSR and client match on frame 0, then persists switches in `sayyesly_locale`.
 */
export function LocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      const secure = typeof window !== "undefined" && window.location.protocol === "https:";
      document.cookie = buildLocaleCookieString(next, { secure });
      document.documentElement.lang = next;
    }
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isKhmer: locale === Locale.Km,
      setLocale,
      t: DICTIONARY[locale],
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Reads the current locale, `isKhmer` flag, `setLocale` setter, and typed dictionary `t`. */
export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

/** Convenience hook returning the active locale's typed dictionary directly. */
export function useT(): Dictionary {
  return useContext(LocaleContext).t;
}

/**
 * Lets a Server Component render pre-built `en` and `km` subtrees and switch
 * instantly on the client without converting the parent file to `"use client"`.
 */
export function LocaleSwitch({ en, km }: { en: ReactNode; km: ReactNode }) {
  const { locale } = useLocale();
  return <>{locale === Locale.Km ? km : en}</>;
}
