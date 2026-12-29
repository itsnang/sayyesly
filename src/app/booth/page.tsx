import type { Metadata } from "next";
import { connection } from "next/server";
import { PhotoboothExperience } from "@/features/photobooth/components/photobooth-experience";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_TITLE } from "@/lib/site";

const BOOTH_TITLE = "Cozy Café Photobooth";
const BOOTH_DESCRIPTION =
  "Snap a free 3 or 4-cut photostrip in 5 original frames and 4 film looks, right in your browser — live camera countdown or gallery upload, zero login, nothing uploaded to a server.";

export const metadata: Metadata = {
  title: BOOTH_TITLE,
  description: BOOTH_DESCRIPTION,
  alternates: { canonical: "/booth" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: `${BOOTH_TITLE} · ${SITE_TITLE}`,
    description: BOOTH_DESCRIPTION,
    url: "/booth",
  },
  twitter: {
    ...BASE_TWITTER,
    title: `${BOOTH_TITLE} · ${SITE_TITLE}`,
    description: BOOTH_DESCRIPTION,
  },
};

export default async function BoothPage() {
  // Match RootLayout's per-request rendering so CSP nonces attach cleanly.
  await connection();
  return (
    <>
      <PhotoboothExperience />
      <TrackOnMount event="booth_opened" />
    </>
  );
}
