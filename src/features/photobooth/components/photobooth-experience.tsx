"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { BoothSaveChannel } from "@/lib/analytics/events";
import { track } from "@/lib/analytics/track";
import { BoothStripUploadMime } from "@/lib/booth-strip-upload";
import {
  BoothPhase,
  CameraFacing,
  StripSaveOutcome,
  type FilmLookId,
  type FrameId,
  type StripField,
} from "../enums";
import type { StripMeta } from "../types";
import { playCountdownTick, playShutterClick } from "../utils/booth-audio";
import {
  BoothActionType,
  boothSessionReducer,
  canPrint,
  createInitialBoothSession,
  getCapturedCount,
  getRequiredShotCount,
  getVisibleShots,
  isBoothBusy,
} from "../utils/booth-session";
import { captureVideoFrame, readImageFileAsShot } from "../utils/image-capture";
import {
  downloadStripPng,
  renderStripForUpload,
  renderStripToDataUrl,
  shareStripPng,
  stripFilename,
} from "../utils/render-strip";
import { getFrameSpec, sanitizeStripMeta } from "../utils/strip-layout";
import { BoothCameraStage, type CameraStatus } from "./booth-camera-stage";
import { BoothHeader } from "./booth-header";
import { CafeWallBackdrop } from "./cafe-wall-backdrop";
import { ShotTray } from "./shot-tray";
import { StripCustomizer } from "./strip-customizer";
import { StripDispenser } from "./strip-dispenser";

export type BoothDateContext = {
  readonly inviteSlug: string;
  readonly backHref: string;
  readonly backLabel: string;
  readonly badgeLabel: string;
  readonly subtitle?: string | undefined;
  readonly canSaveToInvite: boolean;
  readonly uploadsEnabled: boolean;
  readonly savedStripUrl?: string | null | undefined;
  readonly initialMeta: Partial<StripMeta>;
};

type PhotoboothExperienceProps = {
  readonly dateContext?: BoothDateContext | undefined;
};

export type PrintedStripInviteSave = {
  readonly dateContext: BoothDateContext;
  readonly savingToInvite: boolean;
  readonly stripRefreshing: boolean;
  readonly savedCurrentPrint: boolean;
  readonly savedStripUrl: string | null;
  readonly onSaveToInvite: () => void;
};

export type PrintedStripActionsProps = {
  readonly frameName: string;
  readonly inviteSave?: PrintedStripInviteSave | undefined;
  readonly saveFeedback: string | null;
  readonly onReset: () => void;
  readonly onDownload: () => void;
  readonly onShare: () => void;
  readonly onInspect?: (() => void) | undefined;
};

export function PrintedStripActions({
  inviteSave,
  saveFeedback,
  onReset,
  onDownload,
  onShare,
  onInspect,
}: PrintedStripActionsProps) {
  return (
    <div className="relative z-10 mt-5 grid w-full max-w-[700px] items-start gap-6 sm:min-h-[300px] sm:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)]">
      <div className="flex flex-col gap-2.5 rounded-[12px] border border-[#d6c6aa] bg-[#fbf7ee]/95 p-4 shadow-[0_12px_28px_-16px_rgba(52,32,14,0.28)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-hand text-[24px] leading-none font-bold text-[#2b1b0f]">
            Strip ready
          </p>
          <button
            type="button"
            onClick={onReset}
            className="text-[12px] font-medium text-[#6f573d] underline decoration-[#6f573d]/40 underline-offset-4 hover:text-[#2b1b0f]"
          >
            Start over
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {inviteSave &&
            (inviteSave.dateContext.canSaveToInvite && inviteSave.dateContext.uploadsEnabled ? (
              inviteSave.savedCurrentPrint ? (
                <Link
                  href={inviteSave.dateContext.backHref}
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[8px] border-[1.5px] border-[#2e5237] bg-[#366141] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#2c5035]"
                >
                  <span>Saved to invite. View invite →</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={inviteSave.savingToInvite || inviteSave.stripRefreshing}
                  onClick={inviteSave.onSaveToInvite}
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[8px] border-[1.5px] border-[#5e1119] bg-[#781721] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#8d1c28] disabled:opacity-60"
                >
                  <span>
                    {inviteSave.savingToInvite
                      ? "Saving to invite..."
                      : inviteSave.savedStripUrl
                        ? "Update invite strip"
                        : "Save to invite"}
                  </span>
                </button>
              )
            ) : (
              <Link
                href={inviteSave.dateContext.backHref}
                className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[8px] border-[1.5px] border-[#5e1119] bg-[#781721] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#8d1c28]"
              >
                <span>← {inviteSave.dateContext.backLabel}</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex min-h-11 items-center justify-center rounded-[8px] border-[1.5px] border-[#26180e] bg-[#26180e] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#3d291a] active:translate-y-px"
          >
            Save PNG
          </button>
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-11 items-center justify-center rounded-[8px] border-[1.5px] border-[#4b331d] bg-[#fffdf8] px-3.5 py-2 text-[13.5px] font-semibold text-[#26180e] transition hover:bg-[#f4ecdc] active:translate-y-px"
          >
            Share
          </button>
          {onInspect && (
            <button
              type="button"
              onClick={onInspect}
              className="col-span-2 inline-flex min-h-10 items-center justify-center rounded-[8px] border border-[#cbb99a] bg-[#f4ecdc]/75 px-3 py-1.5 text-[12.5px] font-medium text-[#3c2716] transition hover:bg-[#eee3cd]"
            >
              Full size
            </button>
          )}
        </div>

        {inviteSave && !inviteSave.dateContext.canSaveToInvite && (
          <p className="text-center text-[11.5px] text-[#7c6852]">
            Saving to the invite unlocks once they say yes.
          </p>
        )}

        {saveFeedback && (
          <p role="status" aria-live="polite" className="text-center font-mono text-[11.5px] text-[#5c4329]">
            {saveFeedback}
          </p>
        )}
      </div>
      {/* Right column reserves room for the strip hanging from the slot */}
      <div aria-hidden="true" className="hidden sm:block" />
    </div>
  );
}

function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

const noopSubscribe = () => () => {};
const getCameraSupportedSnapshot = () =>
  typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
const getServerCameraSupportedSnapshot = () => true;

/** Subtle vertical oak wood-grain texture encoded as a lightweight SVG background data URI. */
const OAK_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.018 0.24' numOctaves='3' seed='7'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.11'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23w)'/%3E%3C/svg%3E")`;

export function PhotoboothExperience({ dateContext }: PhotoboothExperienceProps) {
  const [state, dispatch] = useReducer(boothSessionReducer, dateContext, (ctx) =>
    createInitialBoothSession(ctx ? { meta: ctx.initialMeta } : undefined),
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const capturedToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealRafRef = useRef<number | null>(null);
  const printedActionsRef = useRef<HTMLDivElement | null>(null);

  const cameraSupported = useSyncExternalStore(
    noopSubscribe,
    getCameraSupportedSnapshot,
    getServerCameraSupportedSnapshot,
  );
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facing, setFacing] = useState<CameraFacing>(CameraFacing.User);
  const [mirrored, setMirrored] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [flashing, setFlashing] = useState(false);
  const [lastCapturedLabel, setLastCapturedLabel] = useState<string | null>(null);
  const [stripRevealed, setStripRevealed] = useState(false);
  const [stripLightboxOpen, setStripLightboxOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [savingToInvite, setSavingToInvite] = useState(false);
  const [savedStripUrl, setSavedStripUrl] = useState<string | null>(dateContext?.savedStripUrl ?? null);
  const [savedCurrentPrint, setSavedCurrentPrint] = useState(false);
  const [stampNow, setStampNow] = useState(() => new Date());
  /** Signature (frame + look + shot order + text) of the strip currently hanging from the dispenser. */
  const [renderedSignature, setRenderedSignature] = useState<string | null>(null);

  const effectiveCameraStatus: CameraStatus = cameraSupported ? cameraStatus : "unavailable";
  const frameSpec = getFrameSpec(state.frameId);
  const firstSlot = frameSpec.slots[0];
  const slotAspectRatio = firstSlot ? firstSlot.width / firstSlot.height : 1.5;
  const visibleShots = getVisibleShots(state);
  const capturedCount = getCapturedCount(state);
  const requiredCount = getRequiredShotCount(state);
  const missingCount = Math.max(0, requiredCount - capturedCount);
  const readyToPrint = canPrint(state);
  const busy = isBoothBusy(state);
  const resolvedMeta = sanitizeStripMeta(state.meta, state.frameId, stampNow);
  const visibleShotIds = visibleShots.map((shot) => shot?.id ?? "").join(",");
  const renderSignature = `${state.frameId}|${state.filmLookId}|${visibleShotIds}|${JSON.stringify(resolvedMeta)}`;
  const stripIsPrinted = state.phase === BoothPhase.Printed && state.printedDataUrl !== null;
  const stripRefreshing = stripIsPrinted && renderedSignature !== renderSignature;

  const startCamera = useCallback(async (targetFacing: CameraFacing) => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraStatus("unavailable");
      setCameraError("Camera is unavailable in this browser. Upload photos instead.");
      return;
    }

    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setCameraStatus("requesting");
    setCameraError(null);
    setNotice(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1280 },
          height: { ideal: 854 },
        },
        audio: false,
      });

      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {
          // Some mobile browsers defer play until user interaction; metadata still streams.
        });
      }
      setCameraStatus("live");
    } catch (error) {
      const isDenied =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "PermissionDeniedError");
      const isNotFound =
        error instanceof DOMException &&
        (error.name === "NotFoundError" || error.name === "DevicesNotFoundError");

      if (isDenied) {
        setCameraStatus("denied");
        setCameraError("Camera permission denied. Allow access in your browser or upload photos.");
      } else if (isNotFound) {
        setCameraStatus("unavailable");
        setCameraError("No camera found. Upload photos instead.");
      } else {
        setCameraStatus("unavailable");
        setCameraError("Could not start the camera. Upload photos instead.");
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (capturedToastTimerRef.current) clearTimeout(capturedToastTimerRef.current);
      if (revealRafRef.current !== null) cancelAnimationFrame(revealRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (state.phase !== BoothPhase.Countdown || state.countdownSeconds === null) return;
    playCountdownTick(state.countdownSeconds, soundEnabled);
  }, [state.phase, state.countdownSeconds, state.activeSlotIndex, soundEnabled]);

  useEffect(() => {
    if (state.phase !== BoothPhase.Countdown) return;
    const timer = setInterval(() => {
      dispatch({ type: BoothActionType.TickCountdown });
    }, 1000);
    return () => clearInterval(timer);
  }, [state.phase]);

  useEffect(() => {
    if (state.phase !== BoothPhase.Capturing) return;

    const rafId = requestAnimationFrame(() => {
      const video = videoRef.current;
      if (!video || effectiveCameraStatus !== "live" || video.videoWidth === 0) {
        setNotice("Camera is not ready. Turn it on or upload photos.");
        dispatch({ type: BoothActionType.CancelCountdown });
        return;
      }

      try {
        const capturedNumber = (state.activeSlotIndex ?? 0) + 1;
        const shot = captureVideoFrame(video, { mirrored });
        playShutterClick(soundEnabled);
        setFlashing(true);
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        flashTimerRef.current = setTimeout(() => setFlashing(false), 180);
        setLastCapturedLabel(`Photo ${capturedNumber} saved`);
        if (capturedToastTimerRef.current) clearTimeout(capturedToastTimerRef.current);
        capturedToastTimerRef.current = setTimeout(() => setLastCapturedLabel(null), 1500);
        dispatch({ type: BoothActionType.CommitCapture, shot });
      } catch {
        setNotice("Photo capture failed. Try again or upload photos.");
        dispatch({ type: BoothActionType.CancelCountdown });
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [state.phase, state.activeSlotIndex, effectiveCameraStatus, mirrored, soundEnabled]);

  useEffect(() => {
    if (state.phase !== BoothPhase.Printed || !state.printedDataUrl) return;
    let nestedRafId: number | null = null;
    const rafId = requestAnimationFrame(() => {
      nestedRafId = requestAnimationFrame(() => {
        setStripRevealed(true);
      });
    });
    revealRafRef.current = rafId;
    return () => {
      cancelAnimationFrame(rafId);
      if (nestedRafId !== null) cancelAnimationFrame(nestedRafId);
    };
  }, [state.phase, state.printCount, state.printedDataUrl]);

  useEffect(() => {
    if (state.phase !== BoothPhase.Printed || state.printedDataUrl === null) return;
    if (renderedSignature === renderSignature) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      renderStripToDataUrl({
        frameId: state.frameId,
        filmLookId: state.filmLookId,
        shots: state.shots,
        meta: state.meta,
        now: stampNow,
      })
        .then((dataUrl) => {
          if (cancelled) return;
          setRenderedSignature(renderSignature);
          setSavedCurrentPrint(false);
          dispatch({ type: BoothActionType.FinishPrinting, dataUrl });
        })
        .catch(() => {
          if (cancelled) return;
          setRenderedSignature(renderSignature);
          setNotice("Could not refresh your strip. Press Reprint to try again.");
        });
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    state.phase,
    state.printedDataUrl,
    state.frameId,
    state.filmLookId,
    state.shots,
    state.meta,
    stampNow,
    renderSignature,
    renderedSignature,
  ]);

  const handleSelectFrame = (frameId: FrameId) => {
    setNotice(null);
    dispatch({ type: BoothActionType.SelectFrame, frameId });
  };

  const handleSelectFilmLook = (filmLookId: FilmLookId) => {
    dispatch({ type: BoothActionType.SelectFilmLook, filmLookId });
  };

  const handleChangeField = (field: StripField, value: string) => {
    dispatch({ type: BoothActionType.UpdateMeta, patch: { [field]: value } });
  };

  const handleEnableCamera = () => {
    void startCamera(facing);
  };

  const handleSwitchFacing = () => {
    const nextFacing = facing === CameraFacing.User ? CameraFacing.Environment : CameraFacing.User;
    setFacing(nextFacing);
    setMirrored(nextFacing === CameraFacing.User);
    if (effectiveCameraStatus === "live") {
      void startCamera(nextFacing);
    }
  };

  const handleUploadFiles = async (fileList: FileList) => {
    setNotice(null);
    setStripRevealed(false);
    const files = Array.from(fileList).slice(0, requiredCount);
    if (files.length === 0) return;

    const loaded = [];
    for (const file of files) {
      try {
        loaded.push(await readImageFileAsShot(file));
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Could not read one of those photos.");
      }
    }
    if (loaded.length > 0) {
      dispatch({ type: BoothActionType.UploadBatch, shots: loaded });
    }
  };

  const handleUploadSlot = async (slotIndex: number, file: File) => {
    setNotice(null);
    setStripRevealed(false);
    try {
      const shot = await readImageFileAsShot(file);
      dispatch({ type: BoothActionType.UploadShot, slotIndex, shot });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not read that photo.");
    }
  };

  const handlePrint = useCallback(async () => {
    if (!readyToPrint) return;
    setNotice(null);
    setSaveFeedback(null);
    setSavedCurrentPrint(false);
    setStripRevealed(false);
    dispatch({ type: BoothActionType.StartPrinting });

    const printNow = new Date();
    const printMeta = sanitizeStripMeta(state.meta, state.frameId, printNow);
    const printShotIds = getVisibleShots(state)
      .map((shot) => shot?.id ?? "")
      .join(",");
    const printSignature = `${state.frameId}|${state.filmLookId}|${printShotIds}|${JSON.stringify(printMeta)}`;
    setStampNow(printNow);

    try {
      const dataUrl = await renderStripToDataUrl({
        frameId: state.frameId,
        filmLookId: state.filmLookId,
        shots: state.shots,
        meta: state.meta,
        now: printNow,
      });
      setRenderedSignature(printSignature);
      dispatch({ type: BoothActionType.FinishPrinting, dataUrl });
      track("booth_strip_printed", { frame: state.frameId, look: state.filmLookId });

      // On compact viewports, gently bring the freshly printed strip actions into view.
      if (typeof window !== "undefined" && window.innerWidth < 640) {
        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        requestAnimationFrame(() => {
          printedActionsRef.current?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "center",
          });
        });
      }
    } catch {
      setNotice("Printing failed. Try again.");
      dispatch({ type: BoothActionType.FailPrinting });
    }
  }, [readyToPrint, state]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (stripLightboxOpen) {
          setStripLightboxOpen(false);
          return;
        }
        if (state.phase === BoothPhase.Countdown || state.phase === BoothPhase.Capturing) {
          dispatch({ type: BoothActionType.CancelCountdown });
        }
        return;
      }

      if (event.code !== "Space" || event.repeat || stripLightboxOpen) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "BUTTON" ||
          target.tagName === "A" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (readyToPrint && !busy) {
        event.preventDefault();
        void handlePrint();
      } else if (effectiveCameraStatus === "live" && !busy) {
        event.preventDefault();
        setStripRevealed(false);
        dispatch({ type: BoothActionType.StartCapture });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stripLightboxOpen, state.phase, readyToPrint, busy, effectiveCameraStatus, handlePrint]);

  const handleDownload = () => {
    if (!state.printedDataUrl) return;
    const filename = stripFilename(state.frameId);
    downloadStripPng(state.printedDataUrl, filename);
    track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Download });
    setSaveFeedback("PNG saved.");
  };

  const handleShare = async () => {
    if (!state.printedDataUrl) return;
    const filename = stripFilename(state.frameId);
    const outcome = await shareStripPng(state.printedDataUrl, filename);
    if (outcome === StripSaveOutcome.Shared) {
      track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Share });
      setSaveFeedback("Strip shared.");
    } else if (outcome === StripSaveOutcome.Downloaded) {
      track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Download });
      setSaveFeedback("PNG saved.");
    }
  };

  const handleSaveToInvite = async () => {
    if (!state.printedDataUrl || savingToInvite || !dateContext?.canSaveToInvite || !dateContext.uploadsEnabled) {
      return;
    }
    setSavingToInvite(true);
    setNotice(null);
    setSaveFeedback(null);

    try {
      const blob = await renderStripForUpload({
        frameId: state.frameId,
        filmLookId: state.filmLookId,
        shots: state.shots,
        meta: state.meta,
        now: stampNow,
      });
      const contentType =
        blob.type === BoothStripUploadMime.Png || blob.type === BoothStripUploadMime.Webp
          ? blob.type
          : BoothStripUploadMime.Jpeg;

      const endpoint = `/api/invites/${encodeURIComponent(dateContext.inviteSlug)}/booth-strip`;
      const presignRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "presign", contentType, size: blob.size }),
      });
      const presignJson = (await presignRes.json().catch(() => ({}))) as {
        uploadUrl?: string;
        publicUrl?: string;
        error?: string;
      };
      if (!presignRes.ok || !presignJson.uploadUrl || !presignJson.publicUrl) {
        throw new Error(presignJson.error ?? "Could not prepare upload. Save PNG above instead.");
      }

      const putRes = await fetch(presignJson.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: blob,
      });
      if (!putRes.ok) {
        throw new Error("Could not upload your strip. Please try again or Save PNG.");
      }

      const commitRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "commit", publicUrl: presignJson.publicUrl }),
      });
      const commitJson = (await commitRes.json().catch(() => ({}))) as {
        boothStripUrl?: string;
        error?: string;
      };
      if (!commitRes.ok || !commitJson.boothStripUrl) {
        throw new Error(commitJson.error ?? "Could not attach strip to your invite.");
      }

      setSavedStripUrl(commitJson.boothStripUrl);
      setSavedCurrentPrint(true);
      setSaveFeedback("Saved to your invite.");
      track("booth_strip_attached", { frame: state.frameId });
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not save to the invite. Use Save PNG instead.",
      );
    } finally {
      setSavingToInvite(false);
    }
  };

  return (
    <div className="studio relative flex min-h-screen flex-col overflow-x-hidden bg-[#f3efe0]">
      <CafeWallBackdrop />

      <div className="relative z-10 flex min-h-screen flex-col">
        <BoothHeader
          backHref={dateContext?.backHref}
          backLabel={dateContext?.backLabel}
          badgeLabel={dateContext?.badgeLabel}
        />

        <main className="mx-auto flex w-full max-w-[940px] flex-1 flex-col items-center px-3 pt-4 pb-16 sm:px-6 sm:pt-12">
          {dateContext && !dateContext.canSaveToInvite && dateContext.subtitle && (
            <p className="mb-4 font-mono text-[11px] tracking-[0.1em] text-[#6d553c] uppercase">
              {dateContext.subtitle}
            </p>
          )}

          {notice && (
            <div
              role="alert"
              className="mb-4 w-full max-w-[680px] rounded-[8px] border border-[#b45343]/40 bg-[#fdf0ec] px-4 py-2 text-center text-[13px] text-[#7c281b] shadow-sm"
            >
              {notice}
            </div>
          )}

          {/* =================================================================
              THE REF #5 OAK WOODEN CAFÉ PHOTOBOOTH CABINET + OAK SHELF
             ================================================================= */}
          <div className="relative flex w-full flex-col items-center">
            {/* Mitered Oak Picture-Frame Wooden Cabinet (sits directly on the oak shelf) */}
            <section
              aria-label="Cozy wooden café photobooth cabinet"
              style={{ backgroundImage: `${OAK_GRAIN_BG}, linear-gradient(150deg, #c99d68 0%, #b78650 52%, #a2703c 100%)` }}
              className="relative z-20 w-full max-w-[700px] border-[12px] border-[#b4834e] bg-[#b78650] shadow-[0_26px_48px_-22px_rgba(44,24,6,0.62),inset_0_0_0_2px_rgba(74,42,14,0.45),0_0_0_1.5px_#7a4e24] sm:border-[16px]"
            >
              {/* Crisp recessed oak panel face */}
              <div
                style={{ backgroundImage: `${OAK_GRAIN_BG}, linear-gradient(180deg, rgba(255,244,224,0.14) 0%, rgba(74,42,14,0.12) 100%)` }}
                className="relative grid items-start gap-4 p-3.5 sm:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] sm:gap-7 sm:p-7"
              >
                {/* LEFT HALF: Recessed Tall Portrait Tablet Screen + Antique Gold Plaque */}
                <BoothCameraStage
                  videoRef={videoRef}
                  cameraStatus={effectiveCameraStatus}
                  cameraError={cameraError}
                  cameraSupported={cameraSupported}
                  mirrored={mirrored}
                  facing={facing}
                  frameId={state.frameId}
                  filmLookId={state.filmLookId}
                  slotAspectRatio={slotAspectRatio}
                  phase={state.phase}
                  countdownDuration={state.countdownDuration}
                  countdownSeconds={state.countdownSeconds}
                  activeSlotIndex={state.activeSlotIndex}
                  capturedCount={capturedCount}
                  requiredCount={requiredCount}
                  readyToPrint={readyToPrint}
                  flashing={flashing}
                  soundEnabled={soundEnabled}
                  lastCapturedLabel={lastCapturedLabel}
                  onEnableCamera={handleEnableCamera}
                  onStartCapture={() => {
                    setStripRevealed(false);
                    dispatch({ type: BoothActionType.StartCapture });
                  }}
                  onCancelCountdown={() => dispatch({ type: BoothActionType.CancelCountdown })}
                  onPrint={() => void handlePrint()}
                  onToggleMirror={() => setMirrored((prev) => !prev)}
                  onSwitchFacing={handleSwitchFacing}
                  onToggleCountdownDuration={() =>
                    dispatch({
                      type: BoothActionType.SetCountdownDuration,
                      seconds: state.countdownDuration === 3 ? 5 : 3,
                    })
                  }
                  onToggleSound={() => setSoundEnabled((prev) => !prev)}
                  onUploadFiles={(files) => void handleUploadFiles(files)}
                />

                {/* RIGHT HALF: Cream Circle Sticker + Carved Wooden Dispenser Mouth (strip hangs freely down!) */}
                <StripDispenser
                  phase={state.phase}
                  frameId={state.frameId}
                  frameName={frameSpec.name}
                  refreshing={stripRefreshing}
                  printedDataUrl={state.printedDataUrl}
                  stripWidth={frameSpec.width}
                  stripHeight={frameSpec.height}
                  stripRevealed={stripRevealed}
                  printCount={state.printCount}
                  onInspectStrip={() => setStripLightboxOpen(true)}
                />
              </div>
            </section>

            {/* Real Thick Oak Café Shelf Plank resting right beneath the wooden cabinet */}
            <div className="relative z-10 -mt-1 w-full max-w-[820px]">
              {/* Top horizontal oak shelf plank edge */}
              <div
                aria-hidden="true"
                style={{ backgroundImage: `${OAK_GRAIN_BG}, linear-gradient(180deg, #c69862 0%, #ad7b45 68%, #885a2b 100%)` }}
                className="h-7 w-full rounded-[2px] border-y border-[#774c22] shadow-[0_14px_24px_-10px_rgba(44,24,6,0.5)] sm:h-8"
              />
              {/* Subtle oak shelf cabinet underside shadow */}
              <div
                aria-hidden="true"
                className="mx-auto h-3 w-[94%] bg-gradient-to-b from-[#69421d]/25 to-transparent"
              />
            </div>
          </div>

          {/* =================================================================
              PRINTED STRIP ACTIONS (tucked beside the hanging strip under the oak shelf on desktop!)
             ================================================================= */}
          {stripIsPrinted && (
            <div ref={printedActionsRef} className="w-full flex justify-center">
              <PrintedStripActions
                frameName={frameSpec.name}
                inviteSave={
                  dateContext
                    ? {
                        dateContext,
                        savingToInvite,
                        stripRefreshing,
                        savedCurrentPrint,
                        savedStripUrl,
                        onSaveToInvite: () => void handleSaveToInvite(),
                      }
                    : undefined
                }
                saveFeedback={saveFeedback}
                onReset={() => {
                  setSaveFeedback(null);
                  setNotice(null);
                  setSavedCurrentPrint(false);
                  setStripRevealed(false);
                  setStripLightboxOpen(false);
                  dispatch({ type: BoothActionType.ResetSession });
                }}
                onDownload={handleDownload}
                onShare={() => void handleShare()}
                onInspect={() => setStripLightboxOpen(true)}
              />
            </div>
          )}

          {/* =================================================================
              BELOW-SHELF STATIONERY SHEET: Photos + Frame + Film Look + Text
             ================================================================= */}
          <div className="mt-5 flex w-full max-w-[700px] flex-col gap-3.5">
            {dateContext && savedStripUrl && (
              <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#d6c6aa] bg-[#fbf7ee]/95 px-3.5 py-2.5 shadow-[0_8px_20px_-14px_rgba(52,32,14,0.2)]">
                <div className="flex min-w-0 items-center gap-3">
                  <Image
                    src={savedStripUrl}
                    alt="Saved photostrip on this invite"
                    width={42}
                    height={96}
                    unoptimized
                    className="h-14 w-auto shrink-0 rounded-[4px] border border-[#cbb998] bg-white object-contain shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.12em] text-[#781721] uppercase">
                      Saved on invite
                    </p>
                    <p className="truncate text-[13px] font-medium text-[#2b1b0f]">
                      Strip saved on this invite.
                    </p>
                  </div>
                </div>
                <Link
                  href={dateContext.backHref}
                  className="shrink-0 rounded-[8px] border border-[#4b331d]/40 bg-[#fffdf8] px-3 py-1.5 text-[12px] font-semibold text-[#2b1b0f] transition hover:bg-[#f2e8d5]"
                >
                  View invite →
                </Link>
              </div>
            )}

            <div className="overflow-hidden rounded-[12px] border border-[#d6c6aa] bg-[#fbf7ee]/95 shadow-[0_10px_24px_-16px_rgba(52,32,14,0.22)]">
              <div className="border-b border-[#e4d8c2] p-3.5 sm:p-4">
                <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-mono text-[10.5px] tracking-[0.12em] text-[#6d553c] uppercase">
                    Photos ({capturedCount}/{requiredCount})
                  </h2>
                  <span className="text-[11.5px] text-[#7c6852]">
                    {capturedCount > 0 && missingCount > 0
                      ? `Add ${missingCount} more ${missingCount === 1 ? "photo" : "photos"} for ${frameSpec.shortName}`
                      : "Retake, swap, or reorder"}
                  </span>
                </div>
                <ShotTray
                  shots={visibleShots}
                  activeSlotIndex={state.activeSlotIndex}
                  filmLookId={state.filmLookId}
                  cameraLive={effectiveCameraStatus === "live"}
                  busy={busy}
                  onRetakeSlot={(slotIndex) => {
                    setStripRevealed(false);
                    dispatch({ type: BoothActionType.RetakeSlot, slotIndex });
                  }}
                  onUploadSlot={(slotIndex, file) => void handleUploadSlot(slotIndex, file)}
                  onClearSlot={(slotIndex) => {
                    setStripRevealed(false);
                    setStripLightboxOpen(false);
                    dispatch({ type: BoothActionType.ClearSlot, slotIndex });
                  }}
                  onSwapSlots={(fromIndex, toIndex) => {
                    dispatch({ type: BoothActionType.SwapSlots, fromIndex, toIndex });
                  }}
                />
              </div>

              <StripCustomizer
                frameId={state.frameId}
                filmLookId={state.filmLookId}
                values={resolvedMeta}
                busy={busy}
                onSelectFrame={handleSelectFrame}
                onSelectFilmLook={handleSelectFilmLook}
                onChangeField={handleChangeField}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Full-resolution strip lightbox for admiring details or long-pressing to Save to Photos on iOS */}
      {stripLightboxOpen && state.printedDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-size ${frameSpec.name} photostrip`}
          onClick={() => setStripLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18100a]/82 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-[420px] flex-col gap-3 rounded-[16px] border border-[#d6c6aa]/45 bg-[#fbf6ea] p-4 text-[#26180e] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-hand text-[24px] leading-none font-bold text-[#2b1b0f]">
                {frameSpec.name}
              </p>
              <button
                type="button"
                aria-label="Close full-size strip"
                onClick={() => setStripLightboxOpen(false)}
                className="grid size-9 place-items-center rounded-[7px] border border-[#cbb99a] bg-[#fffdf8] text-[18px] leading-none text-[#26180e] transition hover:bg-[#f2e8d5]"
              >
                ×
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto py-1">
              <Image
                src={state.printedDataUrl}
                alt={`Full-size ${frameSpec.name} photostrip`}
                width={frameSpec.width}
                height={frameSpec.height}
                unoptimized
                style={{ maxHeight: "62vh", width: "auto", height: "auto" }}
                className="rounded-[3px] object-contain shadow-[0_14px_30px_-14px_rgba(32,18,6,0.55)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-11 items-center justify-center rounded-[9px] border-[1.5px] border-[#26180e] bg-[#26180e] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#3d291a]"
              >
                Save PNG
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex min-h-11 items-center justify-center rounded-[9px] border-[1.5px] border-[#4b331d] bg-[#fffdf8] px-3.5 py-2 text-[13.5px] font-semibold text-[#26180e] transition hover:bg-[#f4ecdc]"
              >
                Share
              </button>
            </div>
            <p className="text-center font-mono text-[10.5px] text-[#7c6852]">
              On iPhone, press and hold the strip to save to Photos.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
