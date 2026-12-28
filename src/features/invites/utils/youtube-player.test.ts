import { describe, expect, test } from "bun:test";
import {
  parsePlayerMessage,
  PlayerErrorCode,
  playerWatchUrl,
  SongPlaybackEvent,
  SongPlaybackStatus,
  transitionPlaybackStatus,
} from "./youtube-player";

describe("parsePlayerMessage", () => {
  test.each([
    [PlayerErrorCode.InvalidParam, 2],
    [PlayerErrorCode.Html5Error, 5],
    [PlayerErrorCode.NotFound, 100],
    [PlayerErrorCode.EmbedDisallowed, 101],
    [PlayerErrorCode.EmbedDisallowedAlt, 150],
  ])("parses YouTube onError event with code %i", (expected, code) => {
    expect(parsePlayerMessage(JSON.stringify({ event: "onError", info: code }))).toEqual({
      kind: "error",
      code: expected,
    });
  });

  test("parses onError when YouTube sends the code as a numeric string or inside infoDelivery.errorCode", () => {
    expect(parsePlayerMessage(JSON.stringify({ event: "onError", info: "150" }))).toEqual({
      kind: "error",
      code: PlayerErrorCode.EmbedDisallowedAlt,
    });
    expect(parsePlayerMessage(JSON.stringify({ event: "infoDelivery", info: { errorCode: 101 } }))).toEqual({
      kind: "error",
      code: PlayerErrorCode.EmbedDisallowed,
    });
  });

  test("ignores unknown error codes and non-player messages", () => {
    expect(parsePlayerMessage(JSON.stringify({ event: "onError", info: 999 }))).toBeNull();
    expect(parsePlayerMessage(JSON.stringify({ event: "onError", info: "bad" }))).toBeNull();
    expect(parsePlayerMessage("not-json")).toBeNull();
    expect(parsePlayerMessage(JSON.stringify("plain string"))).toBeNull();
    expect(parsePlayerMessage(JSON.stringify({ event: "onReady" }))).toBeNull();
  });

  test("parses infoDelivery playback info and onStateChange updates", () => {
    expect(
      parsePlayerMessage(JSON.stringify({ event: "infoDelivery", info: { playerState: 1, currentTime: 26.4, duration: 243 } })),
    ).toEqual({
      kind: "info",
      info: { playerState: 1, currentTime: 26.4, duration: 243 },
    });
    expect(parsePlayerMessage(JSON.stringify({ event: "onStateChange", info: 0 }))).toEqual({
      kind: "info",
      info: { playerState: 0 },
    });
  });
});

describe("transitionPlaybackStatus", () => {
  test("moves idle -> playing when YouTube confirms playback", () => {
    expect(transitionPlaybackStatus(SongPlaybackStatus.Idle, SongPlaybackEvent.Playing)).toBe(SongPlaybackStatus.Playing);
  });

  test("moves idle -> autoplay-blocked on stall, and recovers when user taps or playback starts", () => {
    const blocked = transitionPlaybackStatus(SongPlaybackStatus.Idle, SongPlaybackEvent.AutoplayStalled);
    expect(blocked).toBe(SongPlaybackStatus.AutoplayBlocked);
    expect(transitionPlaybackStatus(blocked, SongPlaybackEvent.Unmute)).toBe(SongPlaybackStatus.Idle);
    expect(transitionPlaybackStatus(blocked, SongPlaybackEvent.Playing)).toBe(SongPlaybackStatus.Playing);
  });

  test("does not mark already-playing or muted playback as autoplay-blocked", () => {
    expect(transitionPlaybackStatus(SongPlaybackStatus.Playing, SongPlaybackEvent.AutoplayStalled)).toBe(SongPlaybackStatus.Playing);
    expect(transitionPlaybackStatus(SongPlaybackStatus.Muted, SongPlaybackEvent.AutoplayStalled)).toBe(SongPlaybackStatus.Muted);
  });

  test("respects mute and unmute without letting stale playing events unmute", () => {
    const muted = transitionPlaybackStatus(SongPlaybackStatus.Playing, SongPlaybackEvent.Mute);
    expect(muted).toBe(SongPlaybackStatus.Muted);
    expect(transitionPlaybackStatus(muted, SongPlaybackEvent.Playing)).toBe(SongPlaybackStatus.Muted);
    expect(transitionPlaybackStatus(muted, SongPlaybackEvent.Unmute)).toBe(SongPlaybackStatus.Idle);
  });

  test("treats embed-error as terminal from any state", () => {
    for (const start of Object.values(SongPlaybackStatus)) {
      const errored = transitionPlaybackStatus(start, SongPlaybackEvent.Error);
      expect(errored).toBe(SongPlaybackStatus.EmbedError);
    }
    for (const event of Object.values(SongPlaybackEvent)) {
      expect(transitionPlaybackStatus(SongPlaybackStatus.EmbedError, event)).toBe(SongPlaybackStatus.EmbedError);
    }
  });
});

describe("playerWatchUrl", () => {
  test("builds the fallback youtu.be watch link with whole non-negative start seconds", () => {
    expect(playerWatchUrl("BzWo-VxJU5I", 26)).toBe("https://youtu.be/BzWo-VxJU5I?t=26");
    expect(playerWatchUrl("BzWo-VxJU5I", 45.9)).toBe("https://youtu.be/BzWo-VxJU5I?t=45");
    expect(playerWatchUrl("BzWo-VxJU5I", -10)).toBe("https://youtu.be/BzWo-VxJU5I?t=0");
    expect(playerWatchUrl("BzWo-VxJU5I")).toBe("https://youtu.be/BzWo-VxJU5I?t=0");
  });
});
