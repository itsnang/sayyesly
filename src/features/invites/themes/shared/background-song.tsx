"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SongClip } from "../../utils/song";
import { listenToPlayer, PlayerCommand, PlayerState, playerCommand, playerSrc } from "../../utils/youtube-player";

/*
 * The Song as background audio: a YouTube player kept out of sight, started by
 * the Recipient's first tap (Envelope's "tap to open", anywhere on Kitten Soft,
 * or the mute/unmute toggle itself). It plays the part the Creator chose, over
 * and over.
 *
 * It loads with the Invite (not at the tap), so the player is ready and the tap
 * itself can start it: browsers only allow sound shortly after a tap.
 */

const RETRY_EVERY_MS = 400;
const RETRY_FOR_MS = 4000;

/** Plays the chosen part of `song` in the background, repeating, once `playing` turns true (the first tap). */
export function BackgroundSong({ song, playing }: { song: SongClip; playing: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [userStarted, setUserStarted] = useState(false);
  const started = useRef(false);
  const userMuted = useRef(false);
  // Captures whether the button was showing "play" or "mute" on pointerdown so
  // themes with a capture-phase document pointerdown listener (useFirstTap)
  // don't flip `playing` to true before `onClick` and invert the user's tap.
  const pointerIntent = useRef<"play" | "mute" | null>(null);
  // The player must know our origin to accept commands; only known in the browser (null while server rendering).
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => null,
  );

  const active = (playing || userStarted) && !muted;

  // Keep it inside the part: YouTube honours `end` only on the first pass, so
  // jump back to the start whenever it reaches the end (or the video ends).
  useEffect(() => {
    if (!loaded) return;
    const end = song.start + song.length;
    const repeat = () => {
      playerCommand(frame.current, PlayerCommand.SeekTo, [song.start, true]);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    return listenToPlayer(frame.current, (info) => {
      if (info.playerState === PlayerState.Playing) started.current = true;
      if (!started.current || userMuted.current) return;
      if (info.playerState === PlayerState.Ended || (info.currentTime !== undefined && info.currentTime >= end)) repeat();
    });
  }, [loaded, song.start, song.length]);

  useEffect(() => {
    if (!active || !loaded) return;
    const play = () => {
      playerCommand(frame.current, PlayerCommand.UnMute);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    play();
    const until = Date.now() + RETRY_FOR_MS;
    const timer = setInterval(() => {
      if (started.current || userMuted.current || Date.now() > until) clearInterval(timer);
      else play();
    }, RETRY_EVERY_MS);
    return () => clearInterval(timer);
  }, [active, loaded]);

  // Stop when they leave the tab or app; carry on when they come back (unless they muted it).
  useEffect(() => {
    if (!active) return;
    const onVisibility = () => {
      if (userMuted.current) return;
      playerCommand(frame.current, document.hidden ? PlayerCommand.Pause : PlayerCommand.Play);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [active]);

  if (!origin) return null;

  const toggleSound = () => {
    const intent = pointerIntent.current ?? (active ? "mute" : "play");
    pointerIntent.current = null;
    if (intent === "mute") {
      userMuted.current = true;
      started.current = false;
      setMuted(true);
      playerCommand(frame.current, PlayerCommand.Pause);
    } else {
      userMuted.current = false;
      setMuted(false);
      setUserStarted(true);
      // Kick playback synchronously inside the click handler so iOS Safari honours the user gesture.
      playerCommand(frame.current, PlayerCommand.UnMute);
      playerCommand(frame.current, PlayerCommand.Play);
    }
  };

  const buttonLabel = active ? "Mute song" : muted ? "Unmute song" : "Play song";

  return (
    <>
      <iframe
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
        onLoad={() => setLoaded(true)}
        // Out of sight but still "on screen": a zero-size or off-page player is more likely to be paused.
        style={{ position: "fixed", right: 0, bottom: 0, width: 2, height: 2, opacity: 0, pointerEvents: "none", border: 0 }}
      />
      <button
        type="button"
        aria-label={buttonLabel}
        title={buttonLabel}
        onPointerDown={() => {
          pointerIntent.current = active ? "mute" : "play";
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
        style={{
          position: "fixed",
          top: "max(14px, env(safe-area-inset-top))",
          right: 14,
          zIndex: 65,
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: "rgba(251, 246, 239, 0.88)",
          border: "1px solid rgba(35, 27, 23, 0.16)",
          color: "#231b17",
          boxShadow: "0 2px 10px -2px rgba(35, 27, 23, 0.16)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          cursor: "pointer",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        <SpeakerIcon playing={active} />
      </button>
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
