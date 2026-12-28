import type { Metadata } from "next";
import { Architects_Daughter, Caveat, Courier_Prime, Fraunces, Instrument_Sans, Kantumruy_Pro } from "next/font/google";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_DESCRIPTION, SITE_HOME_TITLE, SITE_TITLE, SITE_URL } from "@/lib/site";
import { env } from "@/env";
import { LOCALE_COOKIE_NAME, LocaleProvider, parseLocale } from "@/lib/i18n";
import { QueryProvider } from "@/lib/query/query-provider";
import "./globals.css";

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

// Fraunces and Courier Prime are the landing page's and dashboard's display and
// typewriter faces. Not preloaded: every page would download them (~330 KB) before
// its own fonts, including the invite page a Recipient opens on mobile data. The
// browser still fetches them on the pages that draw text with them.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  preload: false,
});

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
});

const architectsDaughter = Architects_Daughter({
  variable: "--font-architects-daughter",
  subsets: ["latin"],
  weight: "400",
});

// Khmer script fallback across the app and Themes. Not preloaded so Latin-only
// pages don't fetch Khmer glyphs upfront; browsers load it whenever Khmer text appears.
const kantumruyPro = Kantumruy_Pro({
  variable: "--font-khmer",
  subsets: ["khmer", "latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Child pages read "log in · sayyesly"; the home page uses the default.
  title: { default: SITE_HOME_TITLE, template: `%s · ${SITE_TITLE}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  // No canonical here: it would be inherited by every page and point them all at "/".
  // Indexable pages set their own.
  openGraph: BASE_OPEN_GRAPH,
  twitter: BASE_TWITTER,
  // fb:app_id, which Meta's Sharing Debugger asks for; every page inherits it. Only when configured.
  ...(env.FACEBOOK_APP_ID ? { facebook: { appId: env.FACEBOOK_APP_ID } } : {}),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Every page renders per request, so Next.js can put this request's CSP nonce
  // (set in proxy.ts) on its scripts. A page prerendered at build time would
  // have no nonce, and the policy would block its scripts.
  await connection();
  const cookieStore = await cookies();
  const initialLocale = parseLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  return (
    <html
      lang={initialLocale}
      className={`${caveat.variable} ${architectsDaughter.variable} ${instrumentSans.variable} ${fraunces.variable} ${courierPrime.variable} ${kantumruyPro.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
