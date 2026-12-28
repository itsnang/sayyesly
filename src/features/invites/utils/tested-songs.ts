import { songFromUrl, type SongLength } from "./song";

export type TestedSong = {
  /** Validated 11-character YouTube video id */
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  /** Verified start offset in whole seconds */
  readonly start: number;
  /** Looping clip length in seconds */
  readonly length: SongLength;
};

/**
 * Curated romantic YouTube clips verified as embeddable (`playableInEmbed: true`)
 * on non-VEVO channels, with pre-tuned chorus/verse start points so Creators can
 * add a reliable Song in one tap.
 */
export const TESTED_SONGS: readonly TestedSong[] = [
  { id: "BzWo-VxJU5I", title: "Last Night on Earth", artist: "Green Day", start: 26, length: 60 },
  { id: "tyKu0uZS86Q", title: "Valentine", artist: "Laufey", start: 42, length: 60 },
  { id: "lSD_L-xic9o", title: "From The Start", artist: "Laufey", start: 40, length: 30 },
  { id: "ucRVDoFkcxc", title: "Nothing", artist: "Bruno Major", start: 44, length: 60 },
  { id: "CnVVjLOGVoY", title: "seasons", artist: "wave to earth", start: 52, length: 60 },
  { id: "PEM0Vs8jf1w", title: "golden hour", artist: "JVKE", start: 62, length: 30 },
];

/** Canonical YouTube link saved on an Invite for a curated Song. */
export function testedSongUrl(song: Pick<TestedSong, "id">): string {
  return `https://www.youtube.com/watch?v=${song.id}`;
}

/** Matches an Invite's current `songUrl` against the curated list, or returns null. */
export function findTestedSong(songUrl: string | null | undefined): TestedSong | null {
  const link = songFromUrl(songUrl);
  if (!link) return null;
  return TESTED_SONGS.find((song) => song.id === link.id) ?? null;
}
