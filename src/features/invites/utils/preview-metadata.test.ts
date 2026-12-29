import { describe, expect, test } from "bun:test";
import { parseQuestion } from "./question";
import { buildInviteMetadata } from "./preview-metadata";

describe("buildInviteMetadata", () => {
  test("a missing Invite returns a not-found title and blocks indexing", () => {
    const meta = buildInviteMetadata({ invite: null, path: "/invite/missing", siteName: "sayyesly" });
    expect(meta).toEqual({
      title: "invite not found",
      robots: { index: false, follow: false },
    });
  });

  test("kitten-soft uses the plain question as title, sets siteName, canonical, twitter, and blocks indexing", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "kitten-soft",
        question: parseQuestion("will you have *dinner* with me?"),
      },
      path: "/invite/abc123",
      siteName: "sayyesly",
    });

    expect(meta).toEqual({
      title: { absolute: "will you have dinner with me?" },
      description: "someone has a question for you 💌",
      alternates: { canonical: "/invite/abc123" },
      robots: { index: false, follow: false },
      openGraph: {
        type: "website",
        siteName: "sayyesly",
        url: "/invite/abc123",
        title: "will you have dinner with me?",
        description: "someone has a question for you 💌",
      },
      twitter: {
        card: "summary_large_image",
        title: "will you have dinner with me?",
        description: "someone has a question for you 💌",
      },
    });
  });

  test("envelope and its renamed love-letter id use a spoiler-free sealed letter tease", () => {
    for (const themeId of ["envelope", "love-letter"]) {
      const meta = buildInviteMetadata({
        invite: {
          themeId,
          question: parseQuestion("secret rooftop *dinner* proposal"),
        },
        path: "/invite/env1",
        siteName: "sayyesly",
      });

      expect(meta.title).toEqual({ absolute: "A sealed letter for you" });
      expect(meta.description).toBe("Someone sealed an invite just for you — tap to open.");
      expect(meta.openGraph).toEqual({
        type: "website",
        siteName: "sayyesly",
        url: "/invite/env1",
        title: "A sealed letter for you",
        description: "Someone sealed an invite just for you — tap to open.",
      });
      expect(JSON.stringify(meta)).not.toContain("secret rooftop");
    }
  });

  test("binder uses a spoiler-free chapters tease", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "binder",
        question: parseQuestion("saturday thrift *adventure*"),
      },
      path: "/invite/bin1",
      siteName: "sayyesly",
    });

    expect(meta.title).toEqual({ absolute: "Chapters planned for you" });
    expect(meta.description).toBe("Someone put together a little notebook plan for you — flip inside.");
    expect(meta.openGraph).toEqual({
      type: "website",
      siteName: "sayyesly",
      url: "/invite/bin1",
      title: "Chapters planned for you",
      description: "Someone put together a little notebook plan for you — flip inside.",
    });
    expect(JSON.stringify(meta)).not.toContain("saturday thrift");
  });

  test("christmas-cat shows the plain question title with a festive description and siteName", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "christmas-cat",
        question: parseQuestion("hot cocoa at *midnight*?"),
      },
      path: "/invite/xmas1",
      siteName: "sayyesly",
    });

    expect(meta.title).toEqual({ absolute: "hot cocoa at midnight?" });
    expect(meta.description).toBe("someone has a festive question for you 🎄");
    expect(meta.openGraph).toEqual({
      type: "website",
      siteName: "sayyesly",
      url: "/invite/xmas1",
      title: "hot cocoa at midnight?",
      description: "someone has a festive question for you 🎄",
    });
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "hot cocoa at midnight?",
      description: "someone has a festive question for you 🎄",
    });
  });

  test("kitten-night keeps the question title and falls back if the question is blank", () => {
    const night = buildInviteMetadata({
      invite: { themeId: "kitten-night", question: parseQuestion("late *ramen*?") },
      path: "/invite/night1",
      siteName: "sayyesly",
    });
    expect(night.title).toEqual({ absolute: "late ramen?" });

    const blank = buildInviteMetadata({
      invite: { themeId: "kitten-soft", question: [{ text: "   ", emphasis: false }] },
      path: "/invite/blank1",
      siteName: "sayyesly",
    });
    expect(blank.title).toEqual({ absolute: "someone has a question for you" });
  });

  test("love-notes uses a spoiler-free romantic wax-seal tease with sayyesly siteName", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "love-notes",
        question: parseQuestion("will you be my *valentine* at rooftop?"),
      },
      path: "/invite/ln1",
      siteName: "sayyesly",
    });

    expect(meta.title).toEqual({ absolute: "A sealed love note for you" });
    expect(meta.description).toBe("Someone sealed a love note just for you — tap to break the wax seal.");
    expect(meta.openGraph).toEqual({
      type: "website",
      siteName: "sayyesly",
      url: "/invite/ln1",
      title: "A sealed love note for you",
      description: "Someone sealed a love note just for you — tap to break the wax seal.",
    });
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "A sealed love note for you",
      description: "Someone sealed a love note just for you — tap to break the wax seal.",
    });
    expect(JSON.stringify(meta)).not.toContain("rooftop");
  });

  test("valentine-kitten shows the plain question title with a valentine description and siteName", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "valentine-kitten",
        question: parseQuestion("will you be my *valentine*?"),
      },
      path: "/invite/vk1",
      siteName: "sayyesly",
    });

    expect(meta.title).toEqual({ absolute: "will you be my valentine?" });
    expect(meta.description).toBe("someone has a valentine question for you 💘");
    expect(meta.openGraph).toEqual({
      type: "website",
      siteName: "sayyesly",
      url: "/invite/vk1",
      title: "will you be my valentine?",
      description: "someone has a valentine question for you 💘",
    });
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "will you be my valentine?",
      description: "someone has a valentine question for you 💘",
    });
  });

  test("sweet-file shows the plain question title with siteName and noindex", () => {
    const meta = buildInviteMetadata({
      invite: {
        themeId: "sweet-file",
        question: parseQuestion("spend a slow *saturday* with me?"),
      },
      path: "/invite/sf1",
      siteName: "sayyesly",
    });

    expect(meta.title).toEqual({ absolute: "spend a slow saturday with me?" });
    expect(meta.description).toBe("someone has a question for you 💌");
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.openGraph).toEqual({
      type: "website",
      siteName: "sayyesly",
      url: "/invite/sf1",
      title: "spend a slow saturday with me?",
      description: "someone has a question for you 💌",
    });
    expect(meta.twitter).toEqual({
      card: "summary_large_image",
      title: "spend a slow saturday with me?",
      description: "someone has a question for you 💌",
    });
  });

  test("never leaks recipientName across any Theme even when a full Invite object is passed", () => {
    for (const themeId of ["kitten-soft", "kitten-night", "envelope", "binder", "christmas-cat", "love-notes", "valentine-kitten", "sweet-file"]) {
      const inviteWithName = {
        themeId,
        recipientName: "Sreyneang",
        question: parseQuestion("coffee this *weekend*?"),
        message: "bring a sweater",
      };
      const meta = buildInviteMetadata({
        invite: inviteWithName,
        path: "/invite/priv1",
        siteName: "sayyesly",
      });
      const serialized = JSON.stringify(meta);
      expect(serialized).not.toContain("Sreyneang");
      expect(serialized).not.toContain("bring a sweater");
    }
  });
});
