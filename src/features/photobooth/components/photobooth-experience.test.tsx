import { describe, expect, mock, test } from "bun:test";
import { Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { FrameId } from "../enums";
import { FRAME_CATALOG } from "../utils/strip-layout";
import {
  PhotoboothExperience,
  PrintedStripActions,
  type BoothDateContext,
} from "./photobooth-experience";

mock.module("server-only", () => ({}));

const PREVIEW_DATE_CONTEXT: BoothDateContext = {
  inviteSlug: "abc123",
  backHref: "/invite/abc123",
  backLabel: "Back to our invite",
  badgeLabel: "Date booth — with Dara",
  subtitle: "Previewing your date photobooth",
  canSaveToInvite: false,
  uploadsEnabled: true,
  savedStripUrl: null,
  initialMeta: { caption: "coffee at riverside" },
};

const CONFIRMED_DATE_CONTEXT: BoothDateContext = {
  ...PREVIEW_DATE_CONTEXT,
  subtitle: "Snap a keepsake strip together",
  canSaveToInvite: true,
};

describe("PhotoboothExperience standalone vs Invite modes", () => {
  test("renders standalone without dateContext using Café Photobooth header, home link, and frame defaults", () => {
    const html = renderToStaticMarkup(<PhotoboothExperience />);

    expect(html).toContain("Café Photobooth");
    expect(html).toContain('href="/"');
    expect(html).toContain('value="coffee &amp; us"');
    expect(html).toContain("Thermal Café Receipt");
    expect(html).toContain("Crimson Theater Ticket");
    expect(html).toContain("Now Playing");
    expect(html).toContain("Scalloped Bow");
    expect(html).toContain("Classic 2×2 Print");
    expect(html).not.toContain("Back to our invite");
    expect(html).not.toContain("Save to our invite");
    expect(html).not.toContain("Once they say yes");
    expect(html).not.toContain("Saved on your invite");
  });

  test("preserves Invite header, back link, subtitle, and initial caption when dateContext is provided", () => {
    const html = renderToStaticMarkup(<PhotoboothExperience dateContext={PREVIEW_DATE_CONTEXT} />);

    expect(html).toContain("Date booth — with Dara");
    expect(html).toContain('href="/invite/abc123"');
    expect(html).toContain("Back to our invite");
    expect(html).toContain("Previewing your date photobooth");
    expect(html).toContain("coffee at riverside");
  });
});

describe("PrintedStripActions", () => {
  const baseProps = {
    frameName: FRAME_CATALOG[FrameId.ThermalReceipt].name,
    savingToInvite: false,
    stripRefreshing: false,
    savedCurrentPrint: false,
    savedStripUrl: null,
    saveFeedback: null,
    onReset: () => {},
    onSaveToInvite: () => {},
    onDownload: () => {},
    onShare: () => {},
  };

  test("shows Save PNG and Share only when dateContext is omitted", () => {
    const html = renderToStaticMarkup(<PrintedStripActions {...baseProps} />);

    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
    expect(html).not.toContain("Save to our invite");
    expect(html).not.toContain("Back to our invite");
    expect(html).not.toContain("Once they say yes");
    expect(html).not.toContain("<a ");
  });

  test("shows Save to our invite alongside Save PNG and Share for a confirmed Invite", () => {
    const html = renderToStaticMarkup(
      <PrintedStripActions {...baseProps} dateContext={CONFIRMED_DATE_CONTEXT} />,
    );

    expect(html).toContain("Save to our invite ♥");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
    expect(html).not.toContain("Once they say yes");
  });

  test("shows Back to our invite and helper note for an unconfirmed Invite preview", () => {
    const html = renderToStaticMarkup(
      <PrintedStripActions {...baseProps} dateContext={PREVIEW_DATE_CONTEXT} />,
    );

    expect(html).toContain("Back to our invite");
    expect(html).toContain('href="/invite/abc123"');
    expect(html).toContain("Once they say yes, you can save your date strip right onto this invite.");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
  });
});

describe("standalone /booth route", () => {
  test("exports indexable public metadata with canonical /booth and Open Graph fields", async () => {
    const { metadata } = await import("@/app/booth/page");

    expect(metadata.title).toBe("Cozy Café Photobooth");
    expect(typeof metadata.description).toBe("string");
    expect(metadata.description!.length).toBeGreaterThan(20);
    expect(metadata.alternates?.canonical).toBe("/booth");
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      siteName: "sayyesly",
      url: "/booth",
      title: "Cozy Café Photobooth · sayyesly",
      description: metadata.description,
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Cozy Café Photobooth · sayyesly",
      description: metadata.description,
    });
  });

  test("renders PhotoboothExperience without dateContext and tracks booth_opened on mount", async () => {
    const { default: BoothPage } = await import("@/app/booth/page");
    const tree = BoothPage();

    expect(isValidElement<{ children?: React.ReactNode }>(tree)).toBe(true);
    const children = isValidElement<{ children?: React.ReactNode }>(tree)
      ? Children.toArray(tree.props.children)
      : [];

    const experienceEl = children.find(
      (child) => isValidElement(child) && child.type === PhotoboothExperience,
    );
    const trackerEl = children.find((child) => isValidElement(child) && child.type === TrackOnMount);

    expect(isValidElement<{ dateContext?: BoothDateContext }>(experienceEl)).toBe(true);
    if (isValidElement<{ dateContext?: BoothDateContext }>(experienceEl)) {
      expect(experienceEl.props.dateContext).toBeUndefined();
    }

    expect(isValidElement<{ event?: string }>(trackerEl)).toBe(true);
    if (isValidElement<{ event?: string }>(trackerEl)) {
      expect(trackerEl.props.event).toBe("booth_opened");
    }

    const html = renderToStaticMarkup(<BoothPage />);
    expect(html).toContain("Café Photobooth");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("Back to our invite");
  });
});
