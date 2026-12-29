"use client";

import { useRef, useState, type ChangeEvent, type DragEvent, type RefObject } from "react";
import { cx } from "@/components/shared/ui";
import { BoothPhase, CameraFacing, FilmLookId, FrameId } from "../enums";
import { FILM_LOOK_CATALOG } from "../utils/film-looks";

export type CameraStatus = "idle" | "requesting" | "live" | "denied" | "unavailable";

type BoothCameraStageProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  cameraSupported: boolean;
  mirrored: boolean;
  facing: CameraFacing;
  frameId: FrameId;
  filmLookId: FilmLookId;
  slotAspectRatio: number;
  phase: BoothPhase;
  countdownDuration: number;
  countdownSeconds: number | null;
  activeSlotIndex: number | null;
  capturedCount: number;
  requiredCount: number;
  readyToPrint: boolean;
  flashing: boolean;
  soundEnabled: boolean;
  lastCapturedLabel: string | null;
  onEnableCamera: () => void;
  onStartCapture: () => void;
  onCancelCountdown: () => void;
  onPrint: () => void;
  onToggleMirror: () => void;
  onSwitchFacing: () => void;
  onToggleCountdownDuration: () => void;
  onToggleSound: () => void;
  onUploadFiles: (files: FileList) => void;
};

/**
 * Left panel of the wooden photobooth cabinet:
 * Recessed portrait viewfinder with active-slot crop brackets, countdown,
 * unified toolbar, drag-and-drop upload, and one primary plaque action below.
 */
export function BoothCameraStage({
  videoRef,
  cameraStatus,
  cameraError,
  cameraSupported,
  mirrored,
  facing,
  frameId,
  filmLookId,
  slotAspectRatio,
  phase,
  countdownDuration,
  countdownSeconds,
  activeSlotIndex,
  capturedCount,
  requiredCount,
  readyToPrint,
  flashing,
  soundEnabled,
  lastCapturedLabel,
  onEnableCamera,
  onStartCapture,
  onCancelCountdown,
  onPrint,
  onToggleMirror,
  onSwitchFacing,
  onToggleCountdownDuration,
  onToggleSound,
  onUploadFiles,
}: BoothCameraStageProps) {
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const isCountingDown = phase === BoothPhase.Countdown || phase === BoothPhase.Capturing;
  const isPrinting = phase === BoothPhase.Printing;
  const isPrinted = phase === BoothPhase.Printed;
  const look = FILM_LOOK_CATALOG[filmLookId];
  const remaining = Math.max(0, requiredCount - capturedCount);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onUploadFiles(event.target.files);
    }
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (isCountingDown || isPrinting) return;
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      if (!draggingFiles) setDraggingFiles(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDraggingFiles(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDraggingFiles(false);
    if (isCountingDown || isPrinting) return;
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onUploadFiles(event.dataTransfer.files);
    }
  };

  const printVerb = frameId === FrameId.ThermalReceipt ? "GET RECEIPT" : "GET STRIP";
  const shouldPrimaryStartCamera =
    cameraStatus === "idle" && cameraSupported && capturedCount === 0 && !readyToPrint;

  const plaqueLabel = isCountingDown
    ? "CANCEL"
    : isPrinting
      ? "PRINTING..."
      : readyToPrint
        ? isPrinted
          ? "REPRINT"
          : printVerb
        : cameraStatus === "live"
          ? capturedCount === 0
            ? `TAKE ${requiredCount} PHOTOS`
            : remaining === 1
              ? "LAST PHOTO"
              : `PHOTO ${capturedCount + 1} OF ${requiredCount}`
          : shouldPrimaryStartCamera
            ? "START CAMERA"
            : cameraStatus === "requesting"
              ? "STARTING..."
              : "UPLOAD PHOTOS";

  const handlePlaquePress = () => {
    if (isPrinting || cameraStatus === "requesting") return;
    if (isCountingDown) {
      onCancelCountdown();
      return;
    }
    if (readyToPrint) {
      onPrint();
      return;
    }
    if (cameraStatus === "live") {
      onStartCapture();
      return;
    }
    if (shouldPrimaryStartCamera) {
      onEnableCamera();
      return;
    }
    bulkInputRef.current?.click();
  };

  return (
    <div
      className="relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Mitered oak bezel around the screen */}
      <div className="relative bg-[linear-gradient(145deg,#9f6e3c_0%,#bc8c57_48%,#86582b_100%)] p-[10px] shadow-[inset_0_2px_4px_rgba(255,238,210,0.35),inset_0_-2px_5px_rgba(52,29,10,0.45),0_4px_10px_rgba(52,29,10,0.22)] sm:p-[12px]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[12px] w-[12px] -translate-x-1.5 -translate-y-1.5 rotate-45 border-r border-b border-[#5b3818]/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-[12px] w-[12px] translate-x-1.5 -translate-y-1.5 -rotate-45 border-b border-l border-[#5b3818]/35"
        />

        {/* Recessed screen glass */}
        <div className="relative flex aspect-[9/13] w-full flex-col overflow-hidden bg-[#17120e] shadow-[inset_0_3px_12px_rgba(0,0,0,0.85)] sm:aspect-[9/14.5]">
          {/* Upper ~69%: viewfinder */}
          <div className="relative flex-1 overflow-hidden bg-[#191410]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              aria-label="Live photobooth camera preview"
              className={cx(
                "h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none",
                mirrored && "-scale-x-100",
                cameraStatus === "live" ? "opacity-100" : "opacity-0",
              )}
              style={{ filter: look.cssFilter }}
            />

            {/* Active-slot framing crop guide */}
            {cameraStatus === "live" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center p-3"
              >
                <div
                  className="relative max-h-[82%] w-full border border-white/25 shadow-[0_0_0_9999px_rgba(14,10,6,0.28)]"
                  style={{ aspectRatio: String(slotAspectRatio) }}
                >
                  <span className="absolute -top-px -left-px h-3.5 w-3.5 border-t-2 border-l-2 border-[#fff6e6]/90" />
                  <span className="absolute -top-px -right-px h-3.5 w-3.5 border-t-2 border-r-2 border-[#fff6e6]/90" />
                  <span className="absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-[#fff6e6]/90" />
                  <span className="absolute -bottom-px -right-px h-3.5 w-3.5 border-r-2 border-b-2 border-[#fff6e6]/90" />
                </div>
              </div>
            )}

            {/* Top toolbar inside viewfinder */}
            <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-1.5">
              <span className="inline-flex h-7 items-center rounded-[5px] bg-black/60 px-2 font-mono text-[10px] font-semibold tracking-[0.1em] text-[#f8f1e2] uppercase backdrop-blur-sm">
                {cameraStatus === "live" ? `LIVE ${capturedCount}/${requiredCount}` : `${capturedCount}/${requiredCount}`}
              </span>

              {cameraStatus === "live" && (
                <div className="pointer-events-auto inline-flex items-center divide-x divide-white/15 overflow-hidden rounded-[6px] border border-white/15 bg-black/60 backdrop-blur-sm">
                  <button
                    type="button"
                    disabled={isCountingDown || isPrinting}
                    onClick={onToggleCountdownDuration}
                    aria-label={`Timer ${countdownDuration} seconds, switch timer`}
                    title={`Timer: ${countdownDuration}s`}
                    className="inline-flex h-8 min-w-8 items-center justify-center px-2 font-mono text-[10.5px] font-semibold text-[#f8f1e2] transition hover:bg-white/10 disabled:opacity-45"
                  >
                    {countdownDuration}s
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-pressed={soundEnabled}
                    aria-label={soundEnabled ? "Shutter sound on" : "Shutter sound off"}
                    title={soundEnabled ? "Sound on" : "Sound off"}
                    className={cx(
                      "grid size-8 place-items-center transition",
                      soundEnabled ? "bg-[#f7efe0] text-[#22160d]" : "text-[#f8f1e2]/80 hover:bg-white/10",
                    )}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 8h3l4-3.5v11L7 12H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
                      {soundEnabled ? (
                        <path d="M14 7.5a3.5 3.5 0 0 1 0 5M16.2 5.3a6.5 6.5 0 0 1 0 9.4" />
                      ) : (
                        <path d="m14 8 4 4m0-4-4 4" />
                      )}
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMirror}
                    aria-pressed={mirrored}
                    aria-label={mirrored ? "Mirror preview on" : "Mirror preview off"}
                    title="Mirror"
                    className={cx(
                      "grid size-8 place-items-center transition",
                      mirrored ? "bg-[#f7efe0] text-[#22160d]" : "text-[#f8f1e2] hover:bg-white/10",
                    )}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 3v14" strokeDasharray="2 2" />
                      <path d="M7 6 3.5 10 7 14V6Z" />
                      <path d="M13 6l3.5 4L13 14V6Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={onSwitchFacing}
                    aria-label={facing === CameraFacing.User ? "Switch to rear camera" : "Switch to front camera"}
                    title="Flip camera"
                    className="grid size-8 place-items-center text-[#f8f1e2] transition hover:bg-white/10"
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 7.5A6 6 0 0 1 15 6l1-1v3.5h-3.5l1.2-1.2" />
                      <path d="M15.5 12.5A6 6 0 0 1 5 14l-1 1v-3.5h3.5l-1.2 1.2" />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Matte standby viewfinder overlay */}
            {cameraStatus !== "live" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1b1511] px-5 pt-9 pb-4 text-center text-[#f7eedf]">
                {/* Quiet camera ground-glass registration corners */}
                <span aria-hidden="true" className="pointer-events-none absolute top-11 left-3.5 h-3 w-3 border-t border-l border-[#a88d67]/30" />
                <span aria-hidden="true" className="pointer-events-none absolute top-11 right-3.5 h-3 w-3 border-t border-r border-[#a88d67]/30" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 border-b border-l border-[#a88d67]/30" />
                <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3.5 h-3 w-3 border-r border-b border-[#a88d67]/30" />

                <div className="mb-2.5 grid size-10 place-items-center rounded-[7px] border border-[#a78655]/45 bg-[#251d16]">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 text-[#e4cda6]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8a2 2 0 0 1 2-2h2l1.4-2h5.2L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                    <circle cx="12" cy="12.5" r="3.2" />
                  </svg>
                </div>
                <p className="font-hand text-[24px] leading-[1.05] font-bold text-[#fdf6e9]">
                  {cameraStatus === "requesting"
                    ? "Starting camera..."
                    : cameraStatus === "denied"
                      ? "Camera blocked"
                      : cameraStatus === "unavailable"
                        ? "Upload photos"
                        : readyToPrint
                          ? "Photos ready"
                          : `Take ${requiredCount} photos`}
                </p>
                <p className="mt-1.5 max-w-[205px] text-[12px] leading-snug text-[#cbb79b]">
                  {cameraError ??
                    (readyToPrint
                      ? `Press ${printVerb.toLowerCase()} below.`
                      : `Use your camera or drop ${requiredCount} photos here.`)}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {shouldPrimaryStartCamera ? (
                    <button
                      type="button"
                      disabled={isCountingDown || isPrinting}
                      onClick={() => bulkInputRef.current?.click()}
                      className="inline-flex min-h-10 items-center rounded-[7px] border border-[#bfa47a]/55 bg-[#2a2017] px-3.5 py-1.5 text-[12.5px] font-medium text-[#f7eedb] transition hover:bg-[#3a2b1e] disabled:opacity-50"
                    >
                      Upload photos
                    </button>
                  ) : (
                    cameraSupported &&
                    cameraStatus !== "requesting" && (
                      <button
                        type="button"
                        onClick={onEnableCamera}
                        className="inline-flex min-h-10 items-center rounded-[7px] border border-[#bfa47a]/55 bg-[#2a2017] px-3.5 py-1.5 text-[12.5px] font-medium text-[#f7eedb] transition hover:bg-[#3a2b1e]"
                      >
                        {cameraStatus === "denied" ? "Retry camera" : "Turn on camera"}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Countdown overlay */}
            {phase === BoothPhase.Countdown && countdownSeconds !== null && (
              <div
                role="status"
                aria-live="assertive"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/25"
              >
                <span
                  key={`${activeSlotIndex ?? 0}-${countdownSeconds}`}
                  className="font-sans text-[82px] leading-none font-bold text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]"
                >
                  {countdownSeconds}
                </span>
                <span className="mt-1.5 rounded-[5px] bg-black/60 px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.12em] text-[#fff6e6] uppercase">
                  Photo {(activeSlotIndex ?? 0) + 1}/{requiredCount}
                </span>
              </div>
            )}

            {/* Brief captured confirmation */}
            {lastCapturedLabel && phase !== BoothPhase.Capturing && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center"
              >
                <span className="rounded-[5px] bg-[#1e140c]/85 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#fbf2df] shadow-sm backdrop-blur-sm">
                  {lastCapturedLabel}
                </span>
              </div>
            )}

            {/* Drag-and-drop highlight */}
            {draggingFiles && (
              <div className="pointer-events-none absolute inset-2 z-20 flex flex-col items-center justify-center rounded-[6px] border-2 border-dashed border-[#f7eedb] bg-[#1c130b]/88 px-4 text-center text-[#fdf6e9]">
                <p className="font-hand text-[24px] font-bold">Drop photos here</p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-[#d6c2a5] uppercase">
                  Up to {requiredCount} photos
                </p>
              </div>
            )}

            {/* Shutter flash */}
            <div
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-0 bg-[#fffdf8] transition-opacity duration-200 motion-reduce:transition-none",
                flashing ? "opacity-95" : "opacity-0",
              )}
            />
          </div>

          {/* Lower ~31%: Antique-Gold Plaque */}
          <div className="relative flex h-[31%] min-h-[108px] flex-col items-center justify-center bg-[linear-gradient(160deg,#a8853f_0%,#92702d_55%,#7c5d22_100%)] px-3 py-3 text-center">
            <svg
              viewBox="0 0 240 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] text-[#dfca8e]/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <rect x="3" y="3" width="234" height="94" rx="2" />
              <rect x="7" y="7" width="226" height="86" rx="1" strokeDasharray="3 3" opacity="0.55" />
              <path d="M7 22 Q16 22 16 7" />
              <path d="M233 22 Q224 22 224 7" />
              <path d="M7 78 Q16 78 16 93" />
              <path d="M233 78 Q224 78 224 93" />
            </svg>

            <button
              type="button"
              disabled={isPrinting || cameraStatus === "requesting"}
              onClick={handlePlaquePress}
              className="relative z-10 inline-flex min-h-11 items-center justify-center rounded-[4px] border-[1.5px] border-[#6b501d] bg-[#f7f2e3] px-5 py-2 font-serif text-[13px] font-bold tracking-[0.14em] text-[#4c3814] uppercase shadow-[0_3px_10px_rgba(36,22,4,0.32),inset_0_0_0_2px_#f7f2e3,inset_0_0_0_3px_rgba(149,114,46,0.3)] transition hover:bg-[#fffcf2] active:translate-y-px disabled:opacity-65"
            >
              <span>{plaqueLabel}</span>
            </button>

            {cameraStatus === "live" && readyToPrint && !isCountingDown && !isPrinting ? (
              <button
                type="button"
                onClick={onStartCapture}
                className="relative z-10 mt-1.5 font-mono text-[10px] tracking-[0.1em] text-[#f8e8c1]/90 uppercase underline decoration-[#f8e8c1]/50 underline-offset-2 hover:text-white"
              >
                Retake all
              </button>
            ) : cameraStatus === "live" && !isCountingDown && !isPrinting ? (
              <p className="relative z-10 mt-1.5 hidden font-mono text-[9.5px] tracking-[0.08em] text-[#f8e8c1]/85 uppercase sm:block">
                Space to shoot · {countdownDuration}s
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <input
        ref={bulkInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/*"
        multiple
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload photos from your gallery"
      />
    </div>
  );
}
