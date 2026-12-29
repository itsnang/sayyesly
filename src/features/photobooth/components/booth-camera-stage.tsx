"use client";

import { useRef, type ChangeEvent, type RefObject } from "react";
import { cx } from "@/components/shared/ui";
import { BoothPhase, CameraFacing, FilmLookId } from "../enums";
import { FILM_LOOK_CATALOG } from "../utils/film-looks";

export type CameraStatus = "idle" | "requesting" | "live" | "denied" | "unavailable";

type BoothCameraStageProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  cameraSupported: boolean;
  mirrored: boolean;
  facing: CameraFacing;
  filmLookId: FilmLookId;
  phase: BoothPhase;
  countdownSeconds: number | null;
  activeSlotIndex: number | null;
  capturedCount: number;
  requiredCount: number;
  flashing: boolean;
  onEnableCamera: () => void;
  onStartCapture: () => void;
  onCancelCountdown: () => void;
  onToggleMirror: () => void;
  onSwitchFacing: () => void;
  onUploadFiles: (files: FileList) => void;
};

export function BoothCameraStage({
  videoRef,
  cameraStatus,
  cameraError,
  cameraSupported,
  mirrored,
  facing,
  filmLookId,
  phase,
  countdownSeconds,
  activeSlotIndex,
  capturedCount,
  requiredCount,
  flashing,
  onEnableCamera,
  onStartCapture,
  onCancelCountdown,
  onToggleMirror,
  onSwitchFacing,
  onUploadFiles,
}: BoothCameraStageProps) {
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const isCountingDown = phase === BoothPhase.Countdown || phase === BoothPhase.Capturing;
  const isPrinting = phase === BoothPhase.Printing;
  const look = FILM_LOOK_CATALOG[filmLookId];
  const remaining = Math.max(0, requiredCount - capturedCount);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onUploadFiles(event.target.files);
    }
    event.target.value = "";
  };

  const statusPillText = isCountingDown
    ? activeSlotIndex !== null
      ? `Posing for shot ${activeSlotIndex + 1} of ${requiredCount}`
      : "Get ready…"
    : cameraStatus === "live"
      ? capturedCount === requiredCount
        ? `All ${requiredCount} shots ready`
        : `${capturedCount}/${requiredCount} captured`
      : "Gallery mode ready";

  const primaryCaptureLabel =
    capturedCount === 0
      ? `Take ${requiredCount} photos`
      : remaining > 0
        ? `Take ${remaining} more ${remaining === 1 ? "photo" : "photos"}`
        : `Retake all ${requiredCount}`;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Recessed matte dark wood monitor bezel */}
      <div className="rounded-[18px] border-[2px] border-[#5d3c1f] bg-[#2a1d13] p-2.5 shadow-[inset_0_3px_12px_rgba(0,0,0,0.65),0_2px_0_rgba(255,235,205,0.28)] sm:p-3">
        <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-mono tracking-[0.06em] text-[#d6be9c] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cx(
                "size-2 rounded-full",
                cameraStatus === "live"
                  ? "bg-[#f4b342] shadow-[0_0_8px_rgba(244,179,66,0.9)]"
                  : "bg-[#7f6954]",
              )}
            />
            <span>{statusPillText}</span>
          </span>
          <span className="text-[#a89074]">{look.name}</span>
        </div>

        {/* Live 3:2 viewfinder matching the receipt slot aspect ratio */}
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#19120d]">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            aria-label="Live photobooth camera preview"
            className={cx(
              "h-full w-full object-cover transition-opacity duration-300",
              mirrored && "-scale-x-100",
              cameraStatus === "live" ? "opacity-100" : "opacity-0",
            )}
            style={{ filter: look.cssFilter }}
          />

          {/* Subtle corner viewfinder framing guides */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-3">
            <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f7eedf]/45" />
            <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f7eedf]/45" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f7eedf]/45" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f7eedf]/45" />
          </div>

          {/* Empty / permission / gallery fallback overlay when camera isn't live */}
          {cameraStatus !== "live" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_top,#35261a,#1b130d_75%)] p-5 text-center text-[#f7eedf]">
              <div className="mb-3 grid size-12 place-items-center rounded-full border border-[#8d6b47]/60 bg-[#2d1f14]">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-6 text-[#ebd7b7]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 8a2 2 0 0 1 2-2h2l1.4-2h5.2L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                  <circle cx="12" cy="12.5" r="3.2" />
                </svg>
              </div>
              <p className="font-serif text-[17px] leading-snug text-[#fdf6ea] sm:text-[19px]">
                {cameraStatus === "requesting"
                  ? "Waking up your camera…"
                  : cameraStatus === "denied"
                    ? "Camera is paused — upload photos instead"
                    : cameraStatus === "unavailable"
                      ? "No camera detected — use your photo gallery"
                      : "Step into the booth"}
              </p>
              <p className="mt-1 max-w-xs text-[12.5px] leading-relaxed text-[#cbb699]">
                {cameraError ??
                  `Snap ${requiredCount} live poses with a 3-2-1 countdown, or pick favorite photos straight from your device.`}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {cameraSupported && cameraStatus !== "requesting" && (
                  <button
                    type="button"
                    onClick={onEnableCamera}
                    className="inline-flex min-h-10 items-center gap-2 rounded-[9px] border border-[#ebd7b7]/50 bg-[#f6ead4] px-4 py-2 text-[13px] font-semibold text-[#2a1d13] shadow-sm transition hover:bg-[#fff6e7] active:translate-y-px"
                  >
                    Turn on camera
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => bulkInputRef.current?.click()}
                  disabled={isCountingDown || isPrinting}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[9px] border border-[#c9ae89]/55 bg-[#362619] px-4 py-2 text-[13px] font-medium text-[#f7eedf] transition hover:bg-[#493422] disabled:opacity-50"
                >
                  Upload photos
                </button>
              </div>
            </div>
          )}

          {/* 3-2-1 countdown overlay */}
          {phase === BoothPhase.Countdown && countdownSeconds !== null && (
            <div
              role="status"
              aria-live="assertive"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#18110c]/30"
            >
              <span
                key={`${activeSlotIndex ?? 0}-${countdownSeconds}`}
                className="grid size-24 place-items-center rounded-full border-2 border-[#fff7e8]/80 bg-[#231810]/65 font-hand text-[64px] leading-none font-bold text-[#fffaf0] shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-[2px] sm:size-28 sm:text-[74px]"
              >
                {countdownSeconds}
              </span>
              <span className="mt-2 rounded-full bg-[#231810]/75 px-3 py-0.5 font-mono text-[11px] tracking-[0.1em] text-[#f4e5cc] uppercase">
                Smile for #{(activeSlotIndex ?? 0) + 1}
              </span>
            </div>
          )}

          {/* Crisp shutter flash */}
          <div
            aria-hidden="true"
            className={cx(
              "pointer-events-none absolute inset-0 bg-[#fffdf8] transition-opacity duration-200 motion-reduce:transition-none",
              flashing ? "opacity-95" : "opacity-0",
            )}
          />
        </div>
      </div>

      {/* Tactile wooden deck controls */}
      <div className="flex flex-wrap items-center gap-2">
        {isCountingDown ? (
          <button
            type="button"
            onClick={onCancelCountdown}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[11px] border-2 border-[#5c2c24] bg-[#a63f32] px-4 py-2 text-[14px] font-semibold text-[#fff9f2] shadow-[0_3px_0_#5c2c24] transition hover:bg-[#b7493b] active:translate-y-[2px] active:shadow-none"
          >
            Cancel countdown
          </button>
        ) : cameraStatus === "live" ? (
          <button
            type="button"
            onClick={onStartCapture}
            disabled={isPrinting}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[11px] border-2 border-[#3e2513] bg-[#fdf5e6] px-4 py-2 text-[14px] font-semibold text-[#2b1a0e] shadow-[0_3px_0_#5e3b1f] transition hover:bg-[#fffaf0] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
          >
            <span aria-hidden="true" className="size-2.5 rounded-full bg-[#c93e32]" />
            <span>{primaryCaptureLabel}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => bulkInputRef.current?.click()}
            disabled={isPrinting}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[11px] border-2 border-[#3e2513] bg-[#fdf5e6] px-4 py-2 text-[14px] font-semibold text-[#2b1a0e] shadow-[0_3px_0_#5e3b1f] transition hover:bg-[#fffaf0] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
          >
            <span>Upload {requiredCount} photos</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {cameraStatus === "live" && (
            <>
              <button
                type="button"
                onClick={onToggleMirror}
                aria-pressed={mirrored}
                aria-label={mirrored ? "Mirror preview on" : "Mirror preview off"}
                title="Flip mirror"
                className={cx(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-[11px] border-[1.5px] px-3 py-2 text-[12.5px] font-medium transition",
                  mirrored
                    ? "border-[#3e2513] bg-[#4c3019] text-[#fdf4e4]"
                    : "border-[#6e4929] bg-[#c79560]/45 text-[#2d1c0f] hover:bg-[#c79560]/70",
                )}
              >
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 3v14" strokeDasharray="2 2" />
                  <path d="M7 6 3.5 10 7 14V6Z" />
                  <path d="M13 6l3.5 4L13 14V6Z" />
                </svg>
                <span className="hidden sm:inline">Mirror</span>
              </button>

              <button
                type="button"
                onClick={onSwitchFacing}
                aria-label={facing === CameraFacing.User ? "Switch to rear camera" : "Switch to front camera"}
                title="Switch front or back camera"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-[11px] border-[1.5px] border-[#6e4929] bg-[#c79560]/45 px-3 py-2 text-[12.5px] font-medium text-[#2d1c0f] transition hover:bg-[#c79560]/70"
              >
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4.5 7.5A6 6 0 0 1 15 6l1-1v3.5h-3.5l1.2-1.2" />
                  <path d="M15.5 12.5A6 6 0 0 1 5 14l-1 1v-3.5h3.5l-1.2 1.2" />
                </svg>
                <span className="hidden sm:inline">Flip</span>
              </button>
            </>
          )}

          {cameraStatus === "live" && (
            <button
              type="button"
              onClick={() => bulkInputRef.current?.click()}
              disabled={isCountingDown || isPrinting}
              aria-label="Upload photos from gallery"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-[11px] border-[1.5px] border-[#6e4929] bg-[#c79560]/45 px-3 py-2 text-[12.5px] font-medium text-[#2d1c0f] transition hover:bg-[#c79560]/70 disabled:opacity-50"
            >
              <svg
                viewBox="0 0 20 20"
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13V4.5m0 0L6.8 7.7M10 4.5l3.2 3.2" />
                <path d="M4 13.5v1.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
              </svg>
              <span>Upload</span>
            </button>
          )}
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
    </div>
  );
}
