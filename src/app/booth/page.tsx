import type { Metadata } from "next";
import { PhotoboothExperience } from "@/features/photobooth/components/photobooth-experience";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_TITLE } from "@/lib/site";

const BOOTH_TITLE = "Cozy Café Photobooth";
const BOOTH_DESCRIPTION =
  "Snap a cozy photostrip right in your browser: 5 curated frames, 4 film looks, camera or gallery upload, and instant PNG download — no account needed.";

export const metadata: Metadata = {
  title: BOOTH_TITLE,
  description: BOOTH_DESCRIPTION,
  alternates: { canonical: "/booth" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/booth",
    title: `${BOOTH_TITLE} · ${SITE_TITLE}`,
    description: BOOTH_DESCRIPTION,
  },
  twitter: {
    ...BASE_TWITTER,
    title: `${BOOTH_TITLE} · ${SITE_TITLE}`,
    description: BOOTH_DESCRIPTION,
  },
};

export default function BoothPage() {
  return (
    <>
      <PhotoboothExperience />
      <TrackOnMount event="booth_opened" />
    </>
  );
}
