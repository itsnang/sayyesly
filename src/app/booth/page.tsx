import type { Metadata } from "next";
import { PhotoboothExperience } from "@/features/photobooth/components/photobooth-experience";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_TITLE } from "@/lib/site";

const BOOTH_TITLE = "Photobooth";
const BOOTH_DESCRIPTION =
  "Snap a photo strip right in your browser or upload from your camera roll. Pick a frame, choose a film look, and save as a PNG. No account needed.";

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
