import { describe, expect, test } from "bun:test";
import {
  buildStartInviteReply,
  interpretGroupCommand,
  interpretPrivateCommand,
  parseCommand,
  parseLinkCode,
  parseStartInviteSlug,
} from "./commands";

describe("parseLinkCode", () => {
  test("accepts a code typed in lowercase or with spaces around it", () => {
    expect(parseLinkCode("  k7pq2xrm ")).toBe("K7PQ2XRM");
  });

  test("rejects anything that can't be a Link code", () => {
    expect(parseLinkCode("")).toBeNull();
    expect(parseLinkCode("K7PQ")).toBeNull();
    expect(parseLinkCode("K7PQ2XRM please")).toBeNull();
    expect(parseLinkCode("'; drop table--")).toBeNull();
  });
});

describe("parseCommand", () => {
  test("/link with a Link code", () => {
    expect(parseCommand("/link K7PQ2XRM", "askherout_bot")).toEqual({ command: "link", arg: "K7PQ2XRM" });
  });

  test("/start with nothing after it", () => {
    expect(parseCommand("/start", "askherout_bot")).toEqual({ command: "start", arg: "" });
  });

  test("in groups, a command addressed to this bot counts and one for another bot doesn't", () => {
    expect(parseCommand("/link@AskHerOut_bot K7PQ2XRM", "askherout_bot")).toEqual({ command: "link", arg: "K7PQ2XRM" });
    expect(parseCommand("/link@some_other_bot K7PQ2XRM", "askherout_bot")).toBeNull();
  });

  test("ordinary chat messages are not commands", () => {
    expect(parseCommand("see you at 7!", "askherout_bot")).toBeNull();
    expect(parseCommand("", "askherout_bot")).toBeNull();
  });
});

describe("interpretGroupCommand", () => {
  const inGroup = (text: string) => interpretGroupCommand(parseCommand(text, "askherout_bot")!);

  test("the one-tap startgroup link arrives as /start with the Link code, and links the group", () => {
    expect(inGroup("/start@AskHerOut_bot K7PQ2XRM")).toEqual({ kind: "link", code: "K7PQ2XRM" });
    expect(inGroup("/start k7pq2xrm")).toEqual({ kind: "link", code: "K7PQ2XRM" });
  });

  test("/link with a Link code links the group too", () => {
    expect(inGroup("/link K7PQ2XRM")).toEqual({ kind: "link", code: "K7PQ2XRM" });
  });

  test("a bare /start or /help gets the hint, and so does /start with something that isn't a code", () => {
    expect(inGroup("/start")).toEqual({ kind: "hint" });
    expect(inGroup("/help")).toEqual({ kind: "hint" });
    expect(inGroup("/start hello")).toEqual({ kind: "hint" });
  });

  test("/link without a valid code explains how to send it", () => {
    expect(inGroup("/link")).toEqual({ kind: "link-usage" });
    expect(inGroup("/link K7PQ")).toEqual({ kind: "link-usage" });
  });

  test("other commands are ignored", () => {
    expect(inGroup("/settings")).toBeNull();
  });
});

describe("parseStartInviteSlug", () => {
  test("extracts a valid invite slug from an inv_<slug> payload while preserving case", () => {
    expect(parseStartInviteSlug("inv_k1tten-d1n")).toBe("k1tten-d1n");
    expect(parseStartInviteSlug("  inv_Ab12_cd-34 ")).toBe("Ab12_cd-34");
  });

  test("rejects missing, empty, or unsafe payloads", () => {
    expect(parseStartInviteSlug("")).toBeNull();
    expect(parseStartInviteSlug("hello")).toBeNull();
    expect(parseStartInviteSlug("inv_")).toBeNull();
    expect(parseStartInviteSlug("inv_bad slug")).toBeNull();
    expect(parseStartInviteSlug("inv_../secret")).toBeNull();
    expect(parseStartInviteSlug("inv_'; drop table--")).toBeNull();
    expect(parseStartInviteSlug(`inv_${"a".repeat(61)}`)).toBeNull();
  });
});

describe("interpretPrivateCommand", () => {
  const inPrivate = (text: string) => interpretPrivateCommand(parseCommand(text, "askherout_bot")!);

  test("/start inv_<slug> resolves to start-invite with the parsed slug", () => {
    expect(inPrivate("/start inv_k1tten-d1n")).toEqual({ kind: "start-invite", slug: "k1tten-d1n" });
    expect(inPrivate("/start@AskHerOut_bot inv_Ab12_cd-34")).toEqual({ kind: "start-invite", slug: "Ab12_cd-34" });
  });

  test("bare /start, non-invite /start payloads, and /help resolve to help", () => {
    expect(inPrivate("/start")).toEqual({ kind: "help" });
    expect(inPrivate("/start hello")).toEqual({ kind: "help" });
    expect(inPrivate("/start inv_")).toEqual({ kind: "help" });
    expect(inPrivate("/help")).toEqual({ kind: "help" });
  });

  test("/link in private chat explains to use it in a group", () => {
    expect(inPrivate("/link K7PQ2XRM")).toEqual({ kind: "link-in-private" });
  });

  test("unknown commands are ignored", () => {
    expect(inPrivate("/settings")).toBeNull();
  });
});

describe("buildStartInviteReply", () => {
  test("builds a ready-to-share reply with Telegram share and studio inline buttons", () => {
    const reply = buildStartInviteReply({
      inviteId: "11111111-1111-4111-8111-111111111111",
      slug: "k1tten-d1n",
      recipientName: "Sreyneang",
      appUrl: "https://sayyesly.com",
    });

    expect(reply.text).toBe(
      [
        "✨ <b>You're all set!</b> I'll message you right here the moment they answer.",
        "",
        "Your invite for <b>Sreyneang</b> is ready to send:",
        "https://sayyesly.com/invite/k1tten-d1n",
      ].join("\n"),
    );

    const shareButton = reply.replyMarkup.inline_keyboard[0]?.[0];
    const studioButton = reply.replyMarkup.inline_keyboard[1]?.[0];
    expect(shareButton).toBeDefined();
    expect(shareButton && "url" in shareButton ? shareButton.text : null).toBe("💌 Share invite");
    const parsedShareUrl = new URL(shareButton && "url" in shareButton ? shareButton.url : "https://invalid");
    expect(parsedShareUrl.origin + parsedShareUrl.pathname).toBe("https://t.me/share/url");
    expect(parsedShareUrl.searchParams.get("url")).toBe("https://sayyesly.com/invite/k1tten-d1n");
    expect(parsedShareUrl.searchParams.get("text")).toBe("I made you a little invite 💌");

    expect(studioButton).toEqual({
      text: "✏️ Open in studio",
      url: "https://sayyesly.com/dashboard/invites/11111111-1111-4111-8111-111111111111",
    });
  });

  test("escapes recipient names and handles blank recipient names cleanly", () => {
    const escaped = buildStartInviteReply({
      inviteId: "11111111-1111-4111-8111-111111111111",
      slug: "k1tten-d1n",
      recipientName: "<b>Bo & Co</b>",
      appUrl: "https://sayyesly.com",
    });
    expect(escaped.text).toContain("Your invite for <b>&lt;b&gt;Bo &amp; Co&lt;/b&gt;</b> is ready to send:");

    const blank = buildStartInviteReply({
      inviteId: "11111111-1111-4111-8111-111111111111",
      slug: "k1tten-d1n",
      recipientName: "   ",
      appUrl: "https://sayyesly.com",
    });
    expect(blank.text).toContain("Your invite is ready to send:");
  });
});
