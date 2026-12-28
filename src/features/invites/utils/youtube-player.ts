/*
 * Talking to an embedded YouTube player (privacy-enhanced mode) through its
 * postMessage protocol, so no YouTube script runs on our pages. Used by the
 * Song's background player (Recipients) and the part picker (studio).
 */

import type { EnumValue } from "@/lib/enums";

export const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";

/** The player's state as it reports it: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering. */
export const PlayerState = { Ended: 0, Playing: 1 } as const;

export type PlayerInfo = { playerState?: number; currentTime?: number; duration?: number };

/** The player functions we call. */
export const PlayerCommand = { Play: "playVideo", Pause: "pauseVideo", UnMute: "unMute", SeekTo: "seekTo" } as const;
export type PlayerCommand = EnumValue<typeof PlayerCommand>;

/** YouTube IFrame API `onError` codes that mean the embedded video cannot play. */
export const PlayerErrorCode = {
  InvalidParam: 2,
  Html5Error: 5,
  NotFound: 100,
  EmbedDisallowed: 101,
  EmbedDisallowedAlt: 150,
} as const;
export type PlayerErrorCode = EnumValue<typeof PlayerErrorCode>;

const PLAYER_ERROR_CODES = new Set<number>(Object.values(PlayerErrorCode));

export function isPlayerErrorCode(value: unknown): value is PlayerErrorCode {
  return typeof value === "number" && PLAYER_ERROR_CODES.has(value);
}

/** High-level playback state for the Recipient's background Song control. */
export const SongPlaybackStatus = {
  Idle: "idle",
  Playing: "playing",
  Muted: "muted",
  AutoplayBlocked: "autoplay-blocked",
  EmbedError: "embed-error",
} as const;
export type SongPlaybackStatus = EnumValue<typeof SongPlaybackStatus>;

/** Events that move the background Song between playback states. */
export const SongPlaybackEvent = {
  Playing: "playing",
  Mute: "mute",
  Unmute: "unmute",
  AutoplayStalled: "autoplay-stalled",
  Error: "error",
} as const;
export type SongPlaybackEvent = EnumValue<typeof SongPlaybackEvent>;

export type ParsedPlayerMessage =
  | { kind: "info"; info: PlayerInfo }
  | { kind: "error"; code: PlayerErrorCode };

function parseErrorCode(value: unknown): PlayerErrorCode | null {
  if (isPlayerErrorCode(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    if (isPlayerErrorCode(parsed)) return parsed;
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parses one JSON message sent by YouTube's embedded player, or returns null when unrelated. */
export function parsePlayerMessage(raw: string): ParsedPlayerMessage | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  const event = typeof parsed.event === "string" ? parsed.event : null;
  const rawInfo = parsed.info;

  if (event === "onError") {
    const code = parseErrorCode(rawInfo);
    return code === null ? null : { kind: "error", code };
  }

  if (event === "onStateChange" && typeof rawInfo === "number") {
    return { kind: "info", info: { playerState: rawInfo } };
  }

  if (!isRecord(rawInfo)) return null;

  const embeddedError = parseErrorCode(rawInfo.errorCode);
  if (embeddedError !== null) {
    return { kind: "error", code: embeddedError };
  }

  const info: PlayerInfo = {};
  if (typeof rawInfo.playerState === "number") info.playerState = rawInfo.playerState;
  if (typeof rawInfo.currentTime === "number") info.currentTime = rawInfo.currentTime;
  if (typeof rawInfo.duration === "number") info.duration = rawInfo.duration;

  if (info.playerState === undefined && info.currentTime === undefined && info.duration === undefined) {
    return null;
  }
  return { kind: "info", info };
}

/** Pure transition table for background Song playback, autoplay stall recovery, and embed errors. */
export function transitionPlaybackStatus(
  status: SongPlaybackStatus,
  event: SongPlaybackEvent,
): SongPlaybackStatus {
  if (status === SongPlaybackStatus.EmbedError || event === SongPlaybackEvent.Error) {
    return SongPlaybackStatus.EmbedError;
  }
  switch (event) {
    case SongPlaybackEvent.Mute:
      return SongPlaybackStatus.Muted;
    case SongPlaybackEvent.Unmute:
      return status === SongPlaybackStatus.Playing ? SongPlaybackStatus.Playing : SongPlaybackStatus.Idle;
    case SongPlaybackEvent.Playing:
      return status === SongPlaybackStatus.Muted ? SongPlaybackStatus.Muted : SongPlaybackStatus.Playing;
    case SongPlaybackEvent.AutoplayStalled:
      return status === SongPlaybackStatus.Idle ? SongPlaybackStatus.AutoplayBlocked : status;
  }
}

/** Direct YouTube watch link at the clip's start time, used when the embedded player reports an error. */
export function playerWatchUrl(videoId: string, start = 0): string {
  const safeStart = Math.max(0, Math.floor(Number.isFinite(start) ? start : 0));
  return `https://youtu.be/${videoId}?t=${safeStart}`;
}

/** Sends a command to the player in `frame`; a no-op until it has loaded. */
export function playerCommand(frame: HTMLIFrameElement | null, func: PlayerCommand, args: unknown[] = []): void {
  frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), PLAYER_ORIGIN);
}

/** The player's embed URL for `videoId`, able to take commands from `origin`. */
export function playerSrc(videoId: string, origin: string, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams({ enablejsapi: "1", origin, playsinline: "1", ...extra });
  return `${PLAYER_ORIGIN}/embed/${videoId}?${params}`;
}

/**
 * Hears what the player in `frame` reports (state, time, duration, and errors).
 * It only reports after being told someone is listening. Returns the cleanup.
 */
export function listenToPlayer(
  frame: HTMLIFrameElement | null,
  onInfo: (info: PlayerInfo) => void,
  onError?: (code: PlayerErrorCode) => void,
): () => void {
  const onMessage = (e: MessageEvent) => {
    if (e.origin !== PLAYER_ORIGIN || e.source !== frame?.contentWindow || typeof e.data !== "string") return;
    const message = parsePlayerMessage(e.data);
    if (!message) return;
    if (message.kind === "error") onError?.(message.code);
    else onInfo(message.info);
  };
  window.addEventListener("message", onMessage);
  frame?.contentWindow?.postMessage(JSON.stringify({ event: "listening" }), PLAYER_ORIGIN);
  if (onError) {
    frame?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: "addEventListener", args: ["onError"] }),
      PLAYER_ORIGIN,
    );
  }
  return () => window.removeEventListener("message", onMessage);
}
