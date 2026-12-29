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
    saveFeedback: null,
    onReset: () => {},
    onDownload: () => {},
    onShare: () => {},
  };

  test("shows Save PNG and Share only when inviteSave is omitted", () => {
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
      <PrintedStripActions {...baseProps} inviteSave={makeInviteSave(CONFIRMED_DATE_CONTEXT)} />,
    );

    expect(html).toContain("Save to our invite ♥");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
    expect(html).not.toContain("Once they say yes");
  });

  test("shows Back to our invite and helper note for an unconfirmed Invite preview", () => {
    const html = renderToStaticMarkup(
      <PrintedStripActions {...baseProps} inviteSave={makeInviteSave(PREVIEW_DATE_CONTEXT)} />,
    );

    expect(html).toContain("Back to our invite");
    expect(html).toContain('href="/invite/abc123"');
    expect(html).toContain("Once they say yes, you can save your date strip right onto this invite.");
    expect(html).toContain("Save PNG");
    expect(html).toContain("Share");
  });
});
