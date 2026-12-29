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
};

export function PrintedStripActions({
  frameName,
  inviteSave,
  saveFeedback,
  onReset,
  onDownload,
  onShare,
}: PrintedStripActionsProps) {
  return (
    <div className="relative z-10 mt-5 grid w-full max-w-[700px] items-start gap-6 sm:min-h-[370px] sm:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)]">
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#d6c6aa] bg-[#faf6ea]/95 p-4 shadow-[0_12px_28px_-16px_rgba(52,32,14,0.32)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-hand text-[24px] leading-none font-bold text-[#2b1b0f]">
            your {frameName.toLowerCase()} is ready
          </p>
          <button
            type="button"
            onClick={onReset}
            className="text-[12px] font-medium text-[#6f573d] underline decoration-[#6f573d]/40 underline-offset-4 hover:text-[#2b1b0f]"
          >
            Clear &amp; retake
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {inviteSave &&
            (inviteSave.dateContext.canSaveToInvite && inviteSave.dateContext.uploadsEnabled ? (
              inviteSave.savedCurrentPrint ? (
                <Link
                  href={inviteSave.dateContext.backHref}
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[9px] border-[1.5px] border-[#2e5237] bg-[#366141] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#2c5035]"
                >
                  <span>Saved to our invite ♥ — View invite →</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={inviteSave.savingToInvite || inviteSave.stripRefreshing}
                  onClick={inviteSave.onSaveToInvite}
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[9px] border-[1.5px] border-[#5e1119] bg-[#781721] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#8d1c28] disabled:opacity-60"
                >
                  <span>
                    {inviteSave.savingToInvite
                      ? "Saving to our invite…"
                      : inviteSave.savedStripUrl
                        ? "Update strip on our invite ♥"
                        : "Save to our invite ♥"}
                  </span>
                </button>
              )
            ) : (
              <Link
                href={inviteSave.dateContext.backHref}
                className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[9px] border-[1.5px] border-[#5e1119] bg-[#781721] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#8d1c28]"
              >
                <span>← {inviteSave.dateContext.backLabel}</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex min-h-11 items-center justify-center rounded-[9px] border-[1.5px] border-[#26180e] bg-[#26180e] px-3.5 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#3d291a] active:translate-y-px"
          >
            Save PNG
          </button>
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-11 items-center justify-center rounded-[9px] border-[1.5px] border-[#4b331d] bg-[#fffdf8] px-3.5 py-2 text-[13.5px] font-semibold text-[#26180e] transition hover:bg-[#f4ecdc] active:translate-y-px"
          >
            Share
          </button>
        </div>

        {inviteSave && !inviteSave.dateContext.canSaveToInvite && (
          <p className="text-center text-[11.5px] text-[#7c6852]">
            Once they say yes, you can save your date strip right onto this invite.
          </p>
        )}

        {saveFeedback && (
          <p role="status" aria-live="polite" className="text-center font-mono text-[11.5px] text-[#5c4329]">
            {saveFeedback}
          </p>
        )}
      </div>
      {/* Right column reserves unobstructed vertical room for the receipt draping down from the wooden slot */}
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
  const revealRafRef = useRef<number | null>(null);

  const cameraSupported = useSyncExternalStore(
    noopSubscribe,
    getCameraSupportedSnapshot,
    getServerCameraSupportedSnapshot,
  );
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facing, setFacing] = useState<CameraFacing>(CameraFacing.User);
  const [mirrored, setMirrored] = useState(true);
  const [flashing, setFlashing] = useState(false);
  const [stripRevealed, setStripRevealed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [savingToInvite, setSavingToInvite] = useState(false);
  const [savedStripUrl, setSavedStripUrl] = useState<string | null>(dateContext?.savedStripUrl ?? null);
  const [savedCurrentPrint, setSavedCurrentPrint] = useState(false);
  const [stampNow, setStampNow] = useState(() => new Date());
  /** Signature (frame + look + text) of the strip currently hanging from the dispenser. */
  const [renderedSignature, setRenderedSignature] = useState<string | null>(null);

  const effectiveCameraStatus: CameraStatus = cameraSupported ? cameraStatus : "unavailable";
  const frameSpec = getFrameSpec(state.frameId);
  const visibleShots = getVisibleShots(state);
  const capturedCount = getCapturedCount(state);
  const requiredCount = getRequiredShotCount(state);
  const readyToPrint = canPrint(state);
  const busy = isBoothBusy(state);
  const resolvedMeta = sanitizeStripMeta(state.meta, state.frameId, stampNow);
  const renderSignature = `${state.frameId}|${state.filmLookId}|${JSON.stringify(resolvedMeta)}`;
  const stripIsPrinted = state.phase === BoothPhase.Printed && state.printedDataUrl !== null;
  const stripRefreshing = stripIsPrinted && renderedSignature !== renderSignature;

  const startCamera = useCallback(async (targetFacing: CameraFacing) => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraStatus("unavailable");
      setCameraError("This browser does not expose camera access. Upload photos from your gallery anytime.");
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
        setCameraError("Camera permission was declined. Allow it in your browser or pick photos from your gallery.");
      } else if (isNotFound) {
        setCameraStatus("unavailable");
        setCameraError("No camera found here. Pick photos straight from your gallery.");
      } else {
        setCameraStatus("unavailable");
        setCameraError("Camera could not start here. Pick photos from your gallery instead.");
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (revealRafRef.current !== null) cancelAnimationFrame(revealRafRef.current);
    };
  }, []);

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
        setNotice("Camera stream is not ready. Turn on the camera or pick photos from your gallery.");
        dispatch({ type: BoothActionType.CancelCountdown });
        return;
      }

      try {
        const shot = captureVideoFrame(video, { mirrored });
        setFlashing(true);
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        flashTimerRef.current = setTimeout(() => setFlashing(false), 180);
        dispatch({ type: BoothActionType.CommitCapture, shot });
      } catch {
        setNotice("Could not snap that photo. Please try again or pick from your gallery.");
        dispatch({ type: BoothActionType.CancelCountdown });
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [state.phase, effectiveCameraStatus, mirrored]);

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

  const handlePrint = async () => {
    if (!readyToPrint) return;
    setNotice(null);
    setSaveFeedback(null);
    setSavedCurrentPrint(false);
    setStripRevealed(false);
    dispatch({ type: BoothActionType.StartPrinting });

    const printNow = new Date();
    const printMeta = sanitizeStripMeta(state.meta, state.frameId, printNow);
    const printSignature = `${state.frameId}|${state.filmLookId}|${JSON.stringify(printMeta)}`;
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
    } catch {
      setNotice("Something went wrong printing your strip. Please try again.");
      dispatch({ type: BoothActionType.FailPrinting });
    }
  };

  const handleDownload = () => {
    if (!state.printedDataUrl) return;
    const filename = stripFilename(state.frameId);
    downloadStripPng(state.printedDataUrl, filename);
    track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Download });
    setSaveFeedback("Saved crisp PNG to your device");
  };

  const handleShare = async () => {
    if (!state.printedDataUrl) return;
    const filename = stripFilename(state.frameId);
    const outcome = await shareStripPng(state.printedDataUrl, filename);
    if (outcome === StripSaveOutcome.Shared) {
      track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Share });
      setSaveFeedback("Shared your strip!");
    } else if (outcome === StripSaveOutcome.Downloaded) {
      track("booth_strip_saved", { frame: state.frameId, channel: BoothSaveChannel.Download });
      setSaveFeedback("Saved PNG (share sheet unavailable here)");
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
      setSaveFeedback("Saved onto your invite keepsake ♥");
      track("booth_strip_attached", { frame: state.frameId });
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not save to your invite. Save PNG above to keep it on your phone.",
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

        <main className="mx-auto flex w-full max-w-[940px] flex-1 flex-col items-center px-3 pt-8 pb-16 sm:px-6 sm:pt-14">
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
                className="relative grid items-start gap-6 p-4 sm:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] sm:gap-7 sm:p-7"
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
                  phase={state.phase}
                  countdownSeconds={state.countdownSeconds}
                  activeSlotIndex={state.activeSlotIndex}
                  capturedCount={capturedCount}
                  requiredCount={requiredCount}
                  readyToPrint={readyToPrint}
                  flashing={flashing}
                  onEnableCamera={handleEnableCamera}
                  onStartCapture={() => {
                    setStripRevealed(false);
                    dispatch({ type: BoothActionType.StartCapture });
                  }}
                  onCancelCountdown={() => dispatch({ type: BoothActionType.CancelCountdown })}
                  onPrint={() => void handlePrint()}
                  onToggleMirror={() => setMirrored((prev) => !prev)}
                  onSwitchFacing={handleSwitchFacing}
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

              {/* Subtle decorative framed Polaroid prop on far right of the shelf (desktop, Ref #5 charm) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[104px] right-2 hidden w-[88px] rotate-[2deg] border-[5px] border-[#b4834e] bg-[#f8f4e8] p-1.5 shadow-[0_10px_20px_-10px_rgba(44,24,6,0.5)] lg:block"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#e5dccb]">
                  <Image
                    src="/themes/love-notes/date-cafe.png"
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover opacity-85"
                  />
                </div>
                <p className="mt-1 text-center font-hand text-[12px] leading-none text-[#5d4631]">our date</p>
              </div>
            </div>
          </div>

          {/* =================================================================
              PRINTED STRIP ACTIONS (tucked beside the hanging strip under the oak shelf on desktop!)
             ================================================================= */}
          {stripIsPrinted && (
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
                dispatch({ type: BoothActionType.ResetSession });
              }}
              onDownload={handleDownload}
              onShare={() => void handleShare()}
            />
          )}

          {/* =================================================================
              BELOW-SHELF COZY STATIONERY TRAY: Shot Slots + 5 Frames + 4 Looks
             ================================================================= */}
          <div className="mt-6 flex w-full max-w-[700px] flex-col gap-4">
            {/* Existing keepsake strip already saved on this Date Invite */}
            {dateContext && savedStripUrl && (
              <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#d6c6aa] bg-[#faf6ea]/95 px-3.5 py-2.5 shadow-[0_8px_20px_-14px_rgba(52,32,14,0.25)]">
                <div className="flex min-w-0 items-center gap-3">
                  <Image
                    src={savedStripUrl}
                    alt="Saved date photostrip on this invite"
                    width={42}
                    height={96}
                    unoptimized
                    className="h-14 w-auto shrink-0 rounded-[4px] border border-[#cbb998] bg-white object-contain shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.12em] text-[#781721] uppercase">
                      Saved on your invite
                    </p>
                    <p className="truncate text-[13px] font-medium text-[#2b1b0f]">
                      Your couple photostrip is pinned to this invite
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
            {/* Compact photo slots strip so you can retake or swap any individual pose */}
            <div className="rounded-[14px] border border-[#d6c6aa] bg-[#faf6ea]/92 p-3.5 shadow-[0_8px_20px_-14px_rgba(52,32,14,0.25)]">
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <h2 className="font-mono text-[10.5px] tracking-[0.12em] text-[#6d553c] uppercase">
                  Your poses ({capturedCount}/{requiredCount})
                </h2>
                <span className="text-[11.5px] text-[#7c6852]">Tap any frame to retake or swap</span>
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
              />
            </div>

            {/* 5 Curated Frames, 4 Film Looks & Editable Words */}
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
        </main>
      </div>
    </div>
  );
}
