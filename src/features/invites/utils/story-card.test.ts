import { describe, expect, test } from "bun:test";
import { storyCardFilename, storyCardFooter } from "./story-card";

describe("storyCardFooter", () => {
  test("free Kitten Soft renders the made with sayyesly attribution footer", () => {
    expect(storyCardFooter("kitten-soft")).toEqual({
      primary: "made with sayyesly",
      secondary: "sayyesly.com",
    });
  });

  test.each(["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder", "kitten-night", "christmas-cat", "love-letter"])(
    "Paid theme %s omits the promotional footer for a clean keepsake card",
    (themeId) => {
      expect(storyCardFooter(themeId)).toBeNull();
    },
  );
});

describe("storyCardFilename", () => {
  test("sanitizes the slug into a safe PNG filename", () => {
    expect(storyCardFilename({ slug: "valentine_2026-abc" })).toBe("sayyesly-valentine_2026-abc-story.png");
    expect(storyCardFilename({ slug: "../weird/slug!" })).toBe("sayyesly-weirdslug-story.png");
    expect(storyCardFilename({ slug: "!!!" })).toBe("sayyesly-invite-story.png");
  });
});
