import "server-only";
import type { Metadata } from "next";
import { SITE_TITLE } from "@/lib/site";
import { buildInviteMetadata } from "../utils/preview-metadata";
import { getPublicInvite } from "./data";

/** Link-preview metadata for an Invite. Never reveals the Recipient's name. */
export async function inviteMetadata(slug: string, path: string): Promise<Metadata> {
  const invite = await getPublicInvite(slug);
  return buildInviteMetadata({ invite, path, siteName: SITE_TITLE });
}
