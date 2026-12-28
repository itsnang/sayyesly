import { describe, expect, test } from "bun:test";
import { answerNotification, creatorAnswerKeyboard, groupAnswerKeyboard } from "./notification";

const base = {
  recipientName: "Sreyneang",
  place: "mauu steak",
  mapUrl: "https://maps.app.goo.gl/abc",
  timezone: "Asia/Phnom_Penh",
  note: null,
  noDodges: 3,
};

describe("answerNotification", () => {
  test("a yes names the Recipient, the place, the date and time in the Invite's zone, and the dodges", () => {
    const text = answerNotification({
      ...base,
      kind: "yes",
      startsAt: new Date("2026-09-25T12:00:00Z"), // Fri 19:00 in Phnom Penh
    });
    expect(text).toBe(
      [
        "🎉 <b>Sreyneang said YES!</b>",
        "",
        "📅 <b>Friday, September 25</b> · 7:00 PM",
        "📍 mauu steak",
        "🗺 https://maps.app.goo.gl/abc",
        "",
        "(Sreyneang tried to click No 3 times 😂)",
      ].join("\n"),
    );
  });

  test("no dodge line when the Recipient never tried No, and singular for one try", () => {
    const yes = { ...base, kind: "yes" as const, startsAt: new Date("2026-09-25T12:00:00Z") };
    expect(answerNotification({ ...yes, noDodges: 0 })).not.toContain("tried to click No");
    expect(answerNotification({ ...yes, noDodges: 1 })).toContain("(Sreyneang tried to click No once 😂)");
  });

  test("maybe later is a warm, occasion-neutral message with no YES, no plan and no dodge teasing", () => {
    const text = answerNotification({ ...base, kind: "maybe_later", startsAt: null, noDodges: 9 });
    expect(text).toBe(
      [
        "💌 <b>Sreyneang said maybe another time.</b>",
        "",
        "Not a no, just another time — you can always reopen the invite when you're both free ✨",
      ].join("\n"),
    );
  });

  test("the Recipient's Note is quoted in both kinds of message", () => {
    const yes = answerNotification({ ...base, kind: "yes", startsAt: new Date("2026-09-25T12:00:00Z"), note: "hi :)" });
    const later = answerNotification({ ...base, kind: "maybe_later", startsAt: null, note: "busy month" });
    expect(yes).toContain('💬 <i>"hi :)"</i>');
    expect(later).toContain('💬 <i>"busy month"</i>');
  });

  test("HTML typed by users is shown as text, not interpreted by Telegram", () => {
    const text = answerNotification({
      ...base,
      recipientName: "<b>Bo</b>",
      kind: "yes",
      startsAt: null,
      place: "A & B's",
      note: "</i><a href='x'>click</a>",
    });
    expect(text).toContain("🎉 <b>&lt;b&gt;Bo&lt;/b&gt; said YES!</b>");
    expect(text).toContain("📍 A &amp; B's");
    expect(text).toContain("&lt;/i&gt;&lt;a href='x'&gt;click&lt;/a&gt;");
  });

  test("an Invite with no Recipient name still reads naturally", () => {
    const yes = answerNotification({ ...base, recipientName: "  ", kind: "yes", startsAt: null, noDodges: 2 });
    expect(yes).toBe(
      [
        "🎉 <b>They said YES!</b>",
        "",
        "📍 mauu steak",
        "🗺 https://maps.app.goo.gl/abc",
        "",
        "(They tried to click No 2 times 😂)",
      ].join("\n"),
    );
    const later = answerNotification({ ...base, recipientName: "", kind: "maybe_later", startsAt: null });
    expect(later.split("\n")[0]).toBe("💌 <b>They said maybe another time.</b>");
  });

  test("a Plan with multiple Stops lists every Stop in order and escapes HTML", () => {
    const text = answerNotification({
      ...base,
      kind: "yes",
      startsAt: new Date("2026-09-25T12:00:00Z"),
      noDodges: 0,
      stops: [
        { title: "Lunch", place: "Gogi & Grill", time: "12:00" },
        { title: "Thrift shops" },
        { title: "Riverside", place: "Riverside", time: "5:30 PM" },
        { title: "<Sunset> drinks", place: "Skybar" },
      ],
    });
    expect(text).toBe(
      [
        "🎉 <b>Sreyneang said YES!</b>",
        "",
        "📅 <b>Friday, September 25</b> · 7:00 PM",
        "📍 <b>Plan:</b>",
        "1. Lunch · Gogi &amp; Grill (12:00)",
        "2. Thrift shops",
        "3. Riverside (5:30 PM)",
        "4. &lt;Sunset&gt; drinks · Skybar",
        "🗺 https://maps.app.goo.gl/abc",
      ].join("\n"),
    );
  });

  test("omits unsafe map URLs from the message text", () => {
    const text = answerNotification({
      ...base,
      kind: "yes",
      startsAt: null,
      mapUrl: "javascript:alert(1)",
      noDodges: 0,
    });
    expect(text).not.toContain("javascript:");
    expect(text).not.toContain("🗺");
  });
});

describe("groupAnswerKeyboard", () => {
  test("attaches a viral CTA button pointing to the app home with utm_source=telegram_group", () => {
    expect(groupAnswerKeyboard("https://sayyesly.com")).toEqual({
      inline_keyboard: [[{ text: "💌 Ask someone out with sayyesly", url: "https://sayyesly.com/?utm_source=telegram_group" }]],
    });
    expect(groupAnswerKeyboard("https://sayyesly.com/")).toEqual({
      inline_keyboard: [[{ text: "💌 Ask someone out with sayyesly", url: "https://sayyesly.com/?utm_source=telegram_group" }]],
    });
  });

  test("returns undefined when the app URL is invalid", () => {
    expect(groupAnswerKeyboard("javascript:alert(1)")).toBeUndefined();
  });
});

describe("creatorAnswerKeyboard", () => {
  const startsAt = new Date("2026-09-25T12:00:00Z");

  test("includes Open Map and Add to Calendar buttons for a Yes answer with both", () => {
    expect(
      creatorAnswerKeyboard({
        kind: "yes",
        slug: "k1tten-d1n",
        appUrl: "https://sayyesly.com",
        startsAt,
        mapUrl: "https://maps.app.goo.gl/abc",
      }),
    ).toEqual({
      inline_keyboard: [
        [
          { text: "📍 Open Map", url: "https://maps.app.goo.gl/abc" },
          { text: "📅 Add to Calendar", url: "https://sayyesly.com/api/invites/k1tten-d1n/calendar" },
        ],
      ],
    });
  });

  test("drops unsafe or missing map URLs while keeping Add to Calendar", () => {
    expect(
      creatorAnswerKeyboard({
        kind: "yes",
        slug: "k1tten-d1n",
        appUrl: "https://sayyesly.com",
        startsAt,
        mapUrl: "javascript:alert(1)",
      }),
    ).toEqual({
      inline_keyboard: [[{ text: "📅 Add to Calendar", url: "https://sayyesly.com/api/invites/k1tten-d1n/calendar" }]],
    });
  });

  test("omits Add to Calendar when startsAt is null and returns undefined when no buttons apply", () => {
    expect(
      creatorAnswerKeyboard({
        kind: "yes",
        slug: "k1tten-d1n",
        appUrl: "https://sayyesly.com",
        startsAt: null,
        mapUrl: "https://maps.app.goo.gl/abc",
      }),
    ).toEqual({
      inline_keyboard: [[{ text: "📍 Open Map", url: "https://maps.app.goo.gl/abc" }]],
    });

    expect(
      creatorAnswerKeyboard({
        kind: "yes",
        slug: "k1tten-d1n",
        appUrl: "https://sayyesly.com",
        startsAt: null,
        mapUrl: null,
      }),
    ).toBeUndefined();
  });

  test("attaches no buttons for MaybeLater answers", () => {
    expect(
      creatorAnswerKeyboard({
        kind: "maybe_later",
        slug: "k1tten-d1n",
        appUrl: "https://sayyesly.com",
        startsAt,
        mapUrl: "https://maps.app.goo.gl/abc",
      }),
    ).toBeUndefined();
  });
});
