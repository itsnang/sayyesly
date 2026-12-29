"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { BoothSaveChannel } from "@/lib/analytics/events";
import { track } from "@/lib/analytics/track";
import {
  BOOTH_HANDOFF_QUERY_PARAM,
  BOOTH_HANDOFF_QUERY_VALUE,
  savePendingBoothStrip,
} from "@/lib/booth-handoff";
import {
  BoothPhase,
  CameraFacing,
  StripSaveOutcome,
  type FilmLookId,
  type FrameId,
  type StripField,
} from "../enums";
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
  renderStripForHandoff,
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

export function PhotoboothExperience() {
  const router = useRouter();
  const [state, dispatch] = useReducer(boothSessionReducer, undefined, () => createInitialBoothSession());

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
  const [handingOff, setHandingOff] = useState(false);
  const [stampNow, setStampNow] = useState(() => new Date());
  /** Signature (frame + look + text) of the strip currently shown in the dispenser. */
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
        setCameraError("Camera permission was declined. You can allow it in your browser or upload photos directly.");
      } else if (isNotFound) {
        setCameraStatus("unavailable");
        setCameraError("No camera found on this device. Upload photos straight from your gallery.");
      } else {
        setCameraStatus("unavailable");
        setCameraError("Camera could not start here. Upload photos from your gallery instead.");
      }
    }
  }, []);

  // Release any active camera stream and pending timers cleanly on unmount.
  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (revealRafRef.current !== null) cancelAnimationFrame(revealRafRef.current);
    };
  }, []);

  // Tick countdown every 1000ms while in Countdown phase.
  useEffect(() => {
    if (state.phase !== BoothPhase.Countdown) return;
    const timer = setInterval(() => {
      dispatch({ type: BoothActionType.TickCountdown });
    }, 1000);
    return () => clearInterval(timer);
  }, [state.phase]);

  // Snap a frame on the next animation frame when the reducer enters Capturing phase.
  useEffect(() => {
    if (state.phase !== BoothPhase.Capturing) return;

    const rafId = requestAnimationFrame(() => {
      const video = videoRef.current;
      if (!video || effectiveCameraStatus !== "live" || video.videoWidth === 0) {
        setNotice("Camera stream is not ready. Turn on the camera or upload photos from your gallery.");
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
        setNotice("Could not snap that photo. Please try again or upload from your gallery.");
        dispatch({ type: BoothActionType.CancelCountdown });
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [state.phase, effectiveCameraStatus, mirrored]);

  // Trigger physical slide-out animation right after a fresh strip finishes printing.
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

  // Re-render the dispensed strip whenever frame, film look or text changes after printing.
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
          dispatch({ type: BoothActionType.FinishPrinting, dataUrl });
        })
        .catch(() => {
          if (cancelled) return;
          setRenderedSignature(renderSignature);
          setNotice("Could not refresh your strip. Press Reprint strip to try again.");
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

  const handleUseInInvite = async () => {
    if (!state.printedDataUrl || handingOff) return;
    setHandingOff(true);
    setNotice(null);
    try {
      const compactDataUrl = await renderStripForHandoff({
        frameId: state.frameId,
        filmLookId: state.filmLookId,
        shots: state.shots,
        meta: state.meta,
        now: stampNow,
      });
      const saved = await savePendingBoothStrip({
        dataUrl: compactDataUrl,
        frameId: state.frameId,
        createdAt: Date.now(),
      });
      if (!saved) {
        setNotice("Your browser blocked temporary handoff storage. Save PNG above and upload it in the studio.");
        setHandingOff(false);
        return;
      }
      track("booth_to_invite_clicked", { frame: state.frameId });
      router.push(`/dashboard/invites/new?${BOOTH_HANDOFF_QUERY_PARAM}=${BOOTH_HANDOFF_QUERY_VALUE}`);
    } catch {
      setNotice("Could not prepare your strip for the invite studio. Save PNG above and upload it directly.");
      setHandingOff(false);
    }
  };

  return (
    <div className="studio relative flex min-h-screen flex-col overflow-x-hidden bg-[#f5ede0]">
      <CafeWallBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col">
        <BoothHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-3.5 pt-5 pb-14 sm:px-6 sm:pt-8">
        {/* Cozy editorial intro */}
        <div className="mb-5 max-w-xl text-center sm:mb-7">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#7c5d3f] uppercase">
            Free · Zero Login · 100% On-Device
          </p>
          <h1 className="font-display mt-1 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#261a11] sm:text-[42px]">
            Cozy Café <em className="font-serif italic">Photobooth</em>
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#6b5a49] sm:text-[15px]">
            Pick a frame, snap 3&ndash;4 candid shots or drop in favorite photos, then press &ldquo;Get strip&rdquo; to print your keepsake.
          </p>
        </div>

        {notice && (
          <div
            role="alert"
            className="mb-4 w-full max-w-2xl rounded-[10px] border border-[#b45343]/40 bg-[#fdf0ec] px-4 py-2.5 text-center text-[13px] text-[#7c281b]"
          >
            {notice}
          </div>
        )}

        {/* Warm Oak Wooden Café Booth Cabinet */}
        <section
          aria-label="Cozy wooden café photobooth cabinet"
          className="relative w-full max-w-[980px] rounded-[28px] border-[3px] border-[#6b4423] bg-[linear-gradient(155deg,#d6a875_0%,#c28c55_45%,#b07841_100%)] p-3.5 shadow-[0_28px_60px_-24px_rgba(62,36,14,0.52),inset_0_2px_0_rgba(255,240,214,0.55),inset_0_-6px_14px_rgba(88,52,22,0.35)] sm:rounded-[34px] sm:p-6"
        >
          {/* Inner mitered wood trim */}
          <div className="rounded-[22px] border-[2px] border-[#7f522b]/75 bg-[linear-gradient(180deg,rgba(255,243,221,0.16),rgba(78,46,18,0.12))] p-3.5 shadow-[inset_0_2px_8px_rgba(74,43,18,0.22)] sm:rounded-[26px] sm:p-5">
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.28fr)_minmax(280px,0.72fr)] lg:gap-7">
              {/* Left / Top: Camera viewfinder + shot thumbnails */}
              <div className="flex min-w-0 flex-col gap-4">
                <BoothCameraStage
                  videoRef={videoRef}
                  cameraStatus={effectiveCameraStatus}
                  cameraError={cameraError}
                  cameraSupported={cameraSupported}
                  mirrored={mirrored}
                  facing={facing}
                  filmLookId={state.filmLookId}
                  phase={state.phase}
                  countdownSeconds={state.countdownSeconds}
                  activeSlotIndex={state.activeSlotIndex}
                  capturedCount={capturedCount}
                  requiredCount={requiredCount}
                  flashing={flashing}
                  onEnableCamera={handleEnableCamera}
                  onStartCapture={() => {
                    setStripRevealed(false);
                    dispatch({ type: BoothActionType.StartCapture });
                  }}
                  onCancelCountdown={() => dispatch({ type: BoothActionType.CancelCountdown })}
                  onToggleMirror={() => setMirrored((prev) => !prev)}
                  onSwitchFacing={handleSwitchFacing}
                  onUploadFiles={(files) => void handleUploadFiles(files)}
                />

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

              {/* Right / Bottom: Circular sign, Get Strip push button & thermal dispenser slot */}
              <div className="flex flex-col items-center rounded-[18px] border border-[#84572f]/55 bg-[#b9824c]/35 px-4 py-5 shadow-[inset_0_2px_10px_rgba(72,41,16,0.18)]">
                <StripDispenser
                  phase={state.phase}
                  readyToPrint={readyToPrint}
                  capturedCount={capturedCount}
                  requiredCount={requiredCount}
                  frameName={frameSpec.name}
                  refreshing={stripRefreshing}
                  printedDataUrl={state.printedDataUrl}
                  stripWidth={frameSpec.width}
                  stripHeight={frameSpec.height}
                  stripRevealed={stripRevealed}
                  printCount={state.printCount}
                  saveFeedback={saveFeedback}
                  handingOff={handingOff}
                  onPrint={() => void handlePrint()}
                  onDownload={handleDownload}
                  onShare={() => void handleShare()}
                  onUseInInvite={() => void handleUseInInvite()}
                  onReset={() => {
                    setSaveFeedback(null);
                    setNotice(null);
                    setStripRevealed(false);
                    dispatch({ type: BoothActionType.ResetSession });
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      </div>
    </div>
  );
}
