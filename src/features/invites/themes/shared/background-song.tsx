"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SongClip } from "../../utils/song";
import { listenToPlayer, PlayerCommand, PlayerState, playerCommand, playerSrc } from "../../utils/youtube-player";

/*
 * The Song as background audio: a privacy-mode YouTube player started on the
 * Recipient's first tap, paired with a visible floating `♪ Play / Mute` pill
 * so Recipients on iOS Safari / in-app WebViews can start playback directly on
 * tap (preserving the user gesture) or mute the audio at any time.
 *
 * It loads with the Invite (not at the tap), so the player is ready when the
 * tap arrives. When it can't auto-play on iOS, the pill stays on `♪ Play`.
 */

const RETRY_EVERY_MS = 400;
const RETRY_FOR_MS = 4000;
const PLAYER_PAUSED = 2;

/** Plays the chosen part of `song` in the background, repeating, with a floating `♪ Play / Mute` pill. */
export function BackgroundSong({ song, playing }: { song: SongClip; playing: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  // Set when the Recipient explicitly taps Mute so auto-play / tab focus doesn't fight them.
  const userMuted = useRef(false);
  // Set once the Recipient either triggered auto-play (`playing`) or tapped the Play pill.
  const [wantPlay, setWantPlay] = useState(false);
  const started = useRef(false);
  const retryTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // The player must know our origin to accept commands; only known in the browser (null while server rendering).
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => null,
  );

  const clearRetry = useCallback(() => {
    if (retryTimer.current !== null) {
      clearInterval(retryTimer.current);
      retryTimer.current = null;
    }
  }, []);

  const kickPlay = useCallback(() => {
    const play = () => {
      playerCommand(frame.current, PlayerCommand.UnMute);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    play();
    clearRetry();
    const until = Date.now() + RETRY_FOR_MS;
    retryTimer.current = setInterval(() => {
      if (started.current || userMuted.current || Date.now() > until) {
        clearRetry();
      } else {
        play();
      }
    }, RETRY_EVERY_MS);
  }, [clearRetry]);

  useEffect(() => clearRetry, [clearRetry]);

  // Keep it inside the chosen clip: YouTube honours `end` only on the first pass,
  // so jump back to `song.start` whenever it reaches the end (or the video ends).
  useEffect(() => {
    if (!loaded) return;
    const end = song.start + song.length;
    const repeat = () => {
      playerCommand(frame.current, PlayerCommand.SeekTo, [song.start, true]);
      playerCommand(frame.current, PlayerCommand.Play);
    };
    return listenToPlayer(frame.current, (info) => {
      if (info.playerState === PlayerState.Playing) {
        started.current = true;
        clearRetry();
        if (!userMuted.current) setIsPlaying(true);
      } else if (info.playerState === PLAYER_PAUSED) {
        setIsPlaying(false);
      }
      if (!started.current || userMuted.current) return;
      if (info.playerState === PlayerState.Ended || (info.currentTime !== undefined && info.currentTime >= end)) {
        repeat();
      }
    });
  }, [loaded, song.start, song.length, clearRetry]);

  // Start automatically when the Theme signals first tap, unless the Recipient muted it.
  useEffect(() => {
    if ((!playing && !wantPlay) || !loaded || userMuted.current) return;
    kickPlay();
    return clearRetry;
  }, [playing, wantPlay, loaded, kickPlay, clearRetry]);

  // Pause when leaving the tab or app; resume when returning only if unmuted.
  useEffect(() => {
    if (!playing && !wantPlay) return;
    const onVisibility = () => {
      if (document.hidden) {
        playerCommand(frame.current, PlayerCommand.Pause);
      } else if (!userMuted.current) {
        playerCommand(frame.current, PlayerCommand.Play);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing, wantPlay]);

  const toggle = () => {
    if (isPlaying) {
      userMuted.current = true;
      clearRetry();
      playerCommand(frame.current, PlayerCommand.Pause);
      setIsPlaying(false);
      return;
    }
    // Call Play synchronously inside the tap handler so iOS Safari honours the user gesture.
    userMuted.current = false;
    setWantPlay(true);
    kickPlay();
  };

  if (!origin) return null;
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
        // Tiny non-zero opacity frame kept on screen so mobile browsers don't immediately suspend it.
        style={{ position: "fixed", right: 0, bottom: 0, width: 2, height: 2, opacity: 0.01, pointerEvents: "none", border: 0 }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? "Mute background song" : "Play background song"}
        style={{
          position: "fixed",
          top: "max(14px, env(safe-area-inset-top))",
          right: 14,
          zIndex: 65,
          minHeight: 36,
          padding: "7px 13px",
          borderRadius: 999,
          border: "1px solid rgba(255, 255, 255, 0.18)",
          background: "rgba(30, 23, 25, 0.82)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          color: "#fbf6ef",
          fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "0.01em",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.18)",
        }}
      >
        <span aria-hidden="true" style={{ fontSize: 14, lineHeight: 1 }}>
          ♪
        </span>
        <span>{isPlaying ? "Mute" : "Play"}</span>
        {isPlaying && (
          <span
            aria-hidden="true"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#ff7eb3",
              boxShadow: "0 0 8px rgba(255, 126, 179, 0.8)",
            }}
          />
        )}
      </button>
    </>
  );
}
