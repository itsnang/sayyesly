"use client";

import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EnumValue } from "@/lib/enums";
import type { SongClip } from "../../utils/song";
import {
  listenToPlayer,
  PlayerCommand,
  PlayerState,
  playerCommand,
  playerSrc,
  playerWatchUrl,
  SongPlaybackEvent,
  SongPlaybackStatus,
  transitionPlaybackStatus,
} from "../../utils/youtube-player";

/*
 * The Song as background audio: a YouTube player kept out of sight, started by
 * the Recipient's first tap (Envelope's "tap to open", anywhere on Kitten Soft,
 * or the mute/unmute toggle itself). It plays the part the Creator chose, over
 * and over.
 *
 * It loads with the Invite (not at the tap), so the player is ready and the tap
 * itself can start it: browsers only allow sound shortly after a tap. If mobile
 * autoplay stalls after 4s, the control expands into a subtle "Tap for music"
 * pill; if YouTube reports an embed error, it switches to an honest "Open song ↗"
 * link rather than pretending music is playing.
 */

const RETRY_EVERY_MS = 400;
const RETRY_FOR_MS = 4000;

const PointerIntent = { Play: "play", Mute: "mute" } as const;
type PointerIntent = EnumValue<typeof PointerIntent>;

const FLOATING_BASE: CSSProperties = {
  position: "fixed",
  top: "max(14px, env(safe-area-inset-top))",
  right: 14,
  zIndex: 65,
  height: 36,
  background: "rgba(251, 246, 239, 0.92)",
  border: "1px solid rgba(35, 27, 23, 0.16)",
  color: "#231b17",
  boxShadow: "0 2px 10px -2px rgba(35, 27, 23, 0.16)",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  touchAction: "manipulation",
  WebkitTapHighlightColor: "transparent",
};

const COMPACT_BUTTON_STYLE: CSSProperties = {
  ...FLOATING_BASE,
  width: 36,
  borderRadius: "50%",
  padding: 0,
};

const PILL_STYLE: CSSProperties = {
  ...FLOATING_BASE,
  borderRadius: 9999,
  padding: "0 12px 0 10px",
  gap: 6,
  fontSize: 12.5,
  fontWeight: 500,
  lineHeight: 1,
  whiteSpace: "nowrap",
  textDecoration: "none",
};

/** Plays the chosen part of `song` in the background, repeating, once `playing` turns true (the first tap). */
export function BackgroundSong({ song, playing }: { song: SongClip; playing: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loadSeq, setLoadSeq] = useState(0);
  const [userStarted, setUserStarted] = useState(false);
  const [status, setStatus] = useState<SongPlaybackStatus>(SongPlaybackStatus.Idle);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const started = useRef(false);
  const userMuted = useRef(false);
  const errored = useRef(false);
  // Captures whether the button was showing "play" or "mute" on pointerdown so
  // themes with a capture-phase document pointerdown listener (useFirstTap)
  // don't flip `playing` to true before `onClick` and invert the user's tap.
  const pointerIntent = useRef<PointerIntent | null>(null);
  // The player must know our origin to accept commands; only known in the browser (null while server rendering).
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => null,
  );

  const loaded = loadSeq > 0;
  const isError = status === SongPlaybackStatus.EmbedError;
  const isMuted = status === SongPlaybackStatus.Muted;
  const isStalled = status === SongPlaybackStatus.AutoplayBlocked;
  const active = (playing || userStarted) && !isMuted && !isError;
  const showingPlaying = active && !isStalled;

  // Keep it inside the part: YouTube honours `end` only on the first pass, so
  // jump back to the start whenever it reaches the end (or the video ends).
  useEffect(() => {
    if (!loaded) return;
    const end = song.start + song.length;
    const repeat = () => {
      playerCommand(frame.current, PlayerCommand.SeekTo, [song.start, true]);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    return listenToPlayer(
      frame.current,
      (info) => {
        if (info.playerState === PlayerState.Playing) {
          started.current = true;
          setStatus((prev) => transitionPlaybackStatus(prev, SongPlaybackEvent.Playing));
        }
        if (!started.current || userMuted.current || errored.current) return;
        if (info.playerState === PlayerState.Ended || (info.currentTime !== undefined && info.currentTime >= end)) repeat();
      },
      () => {
        errored.current = true;
        started.current = false;
        setStatus((prev) => transitionPlaybackStatus(prev, SongPlaybackEvent.Error));
      },
    );
  }, [loaded, loadSeq, song.start, song.length]);

  useEffect(() => {
    if (!active || !loaded || isStalled) return;
    const play = () => {
      playerCommand(frame.current, PlayerCommand.UnMute);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    play();
    const until = Date.now() + RETRY_FOR_MS;
    const timer = setInterval(() => {
      if (started.current || userMuted.current || errored.current) {
        clearInterval(timer);
        return;
      }
      if (Date.now() >= until) {
        clearInterval(timer);
        setStatus((prev) => transitionPlaybackStatus(prev, SongPlaybackEvent.AutoplayStalled));
        return;
      }
      play();
    }, RETRY_EVERY_MS);
    return () => clearInterval(timer);
  }, [active, loaded, loadSeq, isStalled, retryAttempt]);

  // Stop when they leave the tab or app; carry on when they come back (unless they muted it).
  useEffect(() => {
    if (!active || isStalled) return;
    const onVisibility = () => {
      if (userMuted.current || errored.current) return;
      playerCommand(frame.current, document.hidden ? PlayerCommand.Pause : PlayerCommand.Play);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [active, isStalled]);

  if (!origin) return null;

  const toggleSound = () => {
    const intent = pointerIntent.current ?? (showingPlaying ? PointerIntent.Mute : PointerIntent.Play);
    pointerIntent.current = null;
    if (intent === PointerIntent.Mute) {
      userMuted.current = true;
      started.current = false;
      setStatus((prev) => transitionPlaybackStatus(prev, SongPlaybackEvent.Mute));
      playerCommand(frame.current, PlayerCommand.Pause);
    } else {
      userMuted.current = false;
      started.current = false;
      setUserStarted(true);
      setStatus((prev) => transitionPlaybackStatus(prev, SongPlaybackEvent.Unmute));
      setRetryAttempt((n) => n + 1);
      // Kick playback synchronously inside the click handler so iOS Safari honours the user gesture.
      playerCommand(frame.current, PlayerCommand.UnMute);
      playerCommand(frame.current, PlayerCommand.Play);
    }
  };

  const buttonLabel = isStalled ? "Tap for music" : showingPlaying ? "Mute song" : isMuted ? "Unmute song" : "Play song";

  return (
    <>
      <iframe
        key={song.id}
        ref={frame}
        title="Background song"
        aria-hidden="true"
        tabIndex={-1}
        src={playerSrc(song.id, origin, {
          controls: "0",
          start: String(song.start),
          end: String(song.start + song.length),
        })}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => {
          errored.current = false;
          started.current = false;
          setStatus(userMuted.current ? SongPlaybackStatus.Muted : SongPlaybackStatus.Idle);
          setLoadSeq((n) => n + 1);
        }}
        // Out of sight but still "on screen": a zero-size or off-page player is more likely to be paused.
        style={{ position: "fixed", right: 0, bottom: 0, width: 2, height: 2, opacity: 0, pointerEvents: "none", border: 0 }}
      />
      {isError ? (
        <a
          href={playerWatchUrl(song.id, song.start)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open song on YouTube"
          onClick={(e) => e.stopPropagation()}
          style={PILL_STYLE}
        >
          <MusicNoteIcon />
          <span>Open song ↗</span>
        </a>
      ) : (
        <button
          type="button"
          aria-label={buttonLabel}
          title={buttonLabel}
          onPointerDown={() => {
            pointerIntent.current = showingPlaying ? PointerIntent.Mute : PointerIntent.Play;
          }}
          onPointerCancel={() => {
            pointerIntent.current = null;
          }}
          onKeyDown={() => {
            pointerIntent.current = null;
          }}
          onClick={(e) => {
            e.stopPropagation();
            toggleSound();
          }}
          style={isStalled ? PILL_STYLE : COMPACT_BUTTON_STYLE}
        >
          <SpeakerIcon playing={showingPlaying} />
          {isStalled && <span>Tap for music</span>}
        </button>
      )}
    </>
  );
}

function SpeakerIcon({ playing }: { playing: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      {playing ? (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M18.36 5.64a9 9 0 0 1 0 12.72" />
        </>
      ) : (
        <line x1="3" y1="3" x2="21" y2="21" />
      )}
    </svg>
  );
}

function MusicNoteIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}
