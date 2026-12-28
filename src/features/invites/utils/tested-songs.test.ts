import { describe, expect, test } from "bun:test";
import { recognizeSong, SONG_LENGTHS } from "./song";
import { findTestedSong, TESTED_SONGS, testedSongUrl } from "./tested-songs";

describe("TESTED_SONGS", () => {
  test("provides 6 unique, embed-verified romantic clips starting with Last Night on Earth", () => {
    expect(TESTED_SONGS).toHaveLength(6);

    const first = TESTED_SONGS[0];
    expect(first).toBeDefined();
    expect(first?.id).toBe("BzWo-VxJU5I");
    expect(first?.title).toBe("Last Night on Earth");
    expect(first?.artist).toBe("Green Day");
    expect(first?.start).toBe(26);
    expect(first?.length).toBe(60);

    const ids = new Set(TESTED_SONGS.map((song) => song.id));
    expect(ids.size).toBe(TESTED_SONGS.length);
  });

  test("every entry has a valid 11-char YouTube id, canonical link, non-empty metadata, and valid clip bounds", () => {
    for (const song of TESTED_SONGS) {
      expect(song.id).toMatch(/^[\w-]{11}$/);
      expect(song.title.trim().length).toBeGreaterThan(0);
      expect(song.artist.trim().length).toBeGreaterThan(0);
      expect(Number.isInteger(song.start)).toBe(true);
      expect(song.start).toBeGreaterThanOrEqual(0);
      expect(song.start).toBeLessThan(600);
      expect((SONG_LENGTHS as readonly number[]).includes(song.length)).toBe(true);
      expect(song.length === 30 || song.length === 60).toBe(true);

      const url = testedSongUrl(song);
      expect(recognizeSong(url)).toEqual({
        ok: true,
        song: { id: song.id, url },
      });
    }
  });
});

describe("findTestedSong", () => {
  test("matches a curated Song by canonical or shared YouTube URL and returns null otherwise", () => {
    expect(findTestedSong("https://www.youtube.com/watch?v=BzWo-VxJU5I")?.id).toBe("BzWo-VxJU5I");
    expect(findTestedSong("https://youtu.be/BzWo-VxJU5I?t=26")?.id).toBe("BzWo-VxJU5I");
    expect(findTestedSong("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(findTestedSong("")).toBeNull();
    expect(findTestedSong(null)).toBeNull();
  });
});
