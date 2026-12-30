import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FrameId } from "../enums";
import { FRAME_CATALOG } from "../utils/strip-layout";
import {
  PhotoboothExperience,
  PrintedStripActions,
  type BoothDateContext,
  type PrintedStripInviteSave,
} from "./photobooth-experience";

const PREVIEW_DATE_CONTEXT: BoothDateContext = {
  inviteSlug: "abc123",
  backHref: "/invite/abc123",
  backLabel: "Back to invite",
  badgeLabel: "Date booth · Dara",
  subtitle: "Preview mode",
  canSaveToInvite: false,
  uploadsEnabled: true,
  savedStripUrl: null,
  initialMeta: { caption: "coffee at riverside" },
};

const CONFIRMED_DATE_CONTEXT: BoothDateContext = {
  ...PREVIEW_DATE_CONTEXT,
  subtitle: undefined,
  canSaveToInvite: true,
};

function makeInviteSave(dateContext: BoothDateContext): PrintedStripInviteSave {
  return {
    dateContext,
    savingToInvite: false,
    stripRefreshing: false,
    savedCurrentPrint: false,
    savedStripUrl: null,
    onSaveToInvite: () => {},
  };
}

describe("PhotoboothExperience standalone vs Invite modes", () => {
  test("renders standalone without dateContext using Photobooth header, home link, and frame defaults", () => {
    const html = renderToStaticMarkup(<PhotoboothExperience />);

    expect(html).toContain("Photobooth");
    expect(html).toContain('href="/"');
    expect(html).toContain('value="today was fun"');
    expect(html).toContain("Thermal Receipt");
    expect(html).toContain("Theater Ticket");
    expect(html).toContain("Now Playing");
    expect(html).toContain("Scalloped Bow");
    expect(html).toContain("Classic 2×2");
    expect(html).not.toContain("Back to invite");
    expect(html).not.toContain("Save to invite");
    expect(html).not.toContain("once they say yes");
    expect(html).not.toContain("On this invite");
  });

  test("preserves Invite header, back link, subtitle, and initial caption when dateContext is provided", () => {
    const html = renderToStaticMarkup(<PhotoboothExperience dateContext={PREVIEW_DATE_CONTEXT} />);

    expect(html).toContain("Date booth · Dara");
    expect(html).toContain('href="/invite/abc123"');
    expect(html).toContain("Back to invite");
    expect(html).toContain("Preview mode");
    expect(html).toContain("coffee at riverside");
  });
});

describe("PrintedStripActions", () => {
  const baseProps = {
    frameName: FRAME_CATALOG[FrameId.ThermalReceipt].name,
    saveFeedback: null,
    onReset: () => {},
    onDownload: () => {},
    onShare: () => {},
  };

  test("shows Save PNG and Share only when inviteSave is omitted", () => {
    const html = renderToStaticMarkup(<PrintedStripActions {...baseProps} />);

    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
    expect(html).not.toContain("Save to invite");
    expect(html).not.toContain("Back to invite");
    expect(html).not.toContain("once they say yes");
    expect(html).not.toContain("<a ");
  });

  test("shows Save to invite alongside Save PNG and Share for a confirmed Invite", () => {
    const html = renderToStaticMarkup(
      <PrintedStripActions {...baseProps} inviteSave={makeInviteSave(CONFIRMED_DATE_CONTEXT)} />,
    );

    expect(html).toContain("Save to invite");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
    expect(html).not.toContain("once they say yes");
  });

  test("shows Back to invite and helper note for an unconfirmed Invite preview", () => {
    const html = renderToStaticMarkup(
      <PrintedStripActions {...baseProps} inviteSave={makeInviteSave(PREVIEW_DATE_CONTEXT)} />,
    );

    expect(html).toContain("Back to invite");
    expect(html).toContain('href="/invite/abc123"');
    expect(html).toContain("You can save strips to the invite once they say yes.");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
  });
});
