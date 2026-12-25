import type { Metadata } from "next";
import { connection } from "next/server";
import { FAQ_QUESTIONS } from "@/features/landing/components/faq";
import { LandingPage } from "@/features/landing/components/landing-page";
import { landingThemePrices } from "@/features/landing/server/theme-prices";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";

// Title, description and link preview come from the root layout's defaults.
export const metadata: Metadata = {
  keywords: ["date invite", "ask someone out", "interactive date invitation", "telegram date invite", "sayyesly"],
  alternates: { canonical: "/" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/" },
};

export default async function Home() {
  // Rendered per request so prices set in the admin show up without a redeploy
  // (and the build never needs the database).
  await connection();
  const prices = await landingThemePrices();

  const paidOffers = [prices["love-notes"], prices["christmas-cat"], prices.envelope, prices.binder].filter((p) => p !== undefined);
  const lowestPaidCents = paidOffers.length > 0 ? Math.min(...paidOffers.map((p) => p.priceCents)) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: SITE_TITLE,
        applicationCategory: "SocialNetworkingApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        offers: [
          {
            "@type": "Offer",
            price: "0.00",
            priceCurrency: "USD",
            name: "Kitten Soft Theme (Free)",
          },
          ...(lowestPaidCents !== null
            ? [
                {
                  "@type": "Offer",
                  price: (lowestPaidCents / 100).toFixed(2),
                  priceCurrency: "USD",
                  name: "Paid Themes (one-time unlock)",
                },
              ]
            : []),
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_QUESTIONS.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <LandingPage prices={prices} />
    </>
  );
}
