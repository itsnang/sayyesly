"use client";

import { useRef, type ChangeEvent, type RefObject } from "react";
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
  phase: BoothPhase;
  countdownSeconds: number | null;
  activeSlotIndex: number | null;
  capturedCount: number;
  requiredCount: number;
  readyToPrint: boolean;
  flashing: boolean;
  onEnableCamera: () => void;
  onStartCapture: () => void;
  onCancelCountdown: () => void;
  onPrint: () => void;
  onToggleMirror: () => void;
  onSwitchFacing: () => void;
  onUploadFiles: (files: FileList) => void;
};

/**
 * Left half of the Ref #5 Oak Wooden Café Box:
 * Recessed portrait tablet screen inside a crisp mitered oak bezel.
 * Top ~68%: live portrait camera viewfinder with centered bold white countdown (`3-2-1`).
 * Bottom ~32%: antique-gold ornamental filigree plaque with the centered vintage cream
 * ticket button (`• GET RECEIPT •` / `• TAKE PHOTOS •` / `• ADD PHOTOS •`).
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
  phase,
  countdownSeconds,
  activeSlotIndex,
  capturedCount,
  requiredCount,
  readyToPrint,
  flashing,
  onEnableCamera,
  onStartCapture,
  onCancelCountdown,
  onPrint,
  onToggleMirror,
  onSwitchFacing,
  onUploadFiles,
}: BoothCameraStageProps) {
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const isCountingDown = phase === BoothPhase.Countdown || phase === BoothPhase.Capturing;
  const isPrinting = phase === BoothPhase.Printing;
  const isPrinted = phase === BoothPhase.Printed;
  const look = FILM_LOOK_CATALOG[filmLookId];

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onUploadFiles(event.target.files);
    }
    event.target.value = "";
  };

  const printVerb = frameId === FrameId.ThermalReceipt ? "GET RECEIPT" : "GET STRIP";

  // Unified primary plaque button inside the antique gold lower screen (Ref #5):
  // - Counting down -> Cancel
  // - Ready to print -> GET RECEIPT / GET STRIP (or REPRINT)
  // - Camera live & needs photos -> TAKE PHOTOS (starts 3-2-1 countdown)
  // - Camera off & needs photos -> ADD PHOTOS (opens gallery upload)
  const plaqueLabel = isCountingDown
    ? "CANCEL"
    : isPrinting
      ? "PRINTING…"
      : readyToPrint
        ? isPrinted
          ? `REPRINT`
          : printVerb
        : cameraStatus === "live"
          ? capturedCount === 0
            ? "TAKE PHOTOS"
            : `POSE ${capturedCount + 1} OF ${requiredCount}`
          : "ADD PHOTOS";

  const handlePlaquePress = () => {
    if (isPrinting) return;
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
    bulkInputRef.current?.click();
  };

  return (
    <div className="relative">
      {/* Inner recessed mitered oak picture-frame bezel around the portrait tablet screen */}
      <div
        className="relative bg-[linear-gradient(145deg,#9f6e3c_0%,#bc8c57_48%,#86582b_100%)] p-[10px] shadow-[inset_0_2px_4px_rgba(255,238,210,0.4),inset_0_-2px_5px_rgba(52,29,10,0.45),0_4px_10px_rgba(52,29,10,0.22)] sm:p-[12px]"
      >
        {/* Subtle 45-degree corner miter hairlines */}
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-[12px] w-[12px] border-r border-b border-[#5b3818]/35 rotate-45 -translate-x-1.5 -translate-y-1.5" />
        <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-[12px] w-[12px] border-l border-b border-[#5b3818]/35 -rotate-45 translate-x-1.5 -translate-y-1.5" />

        {/* Recessed black tablet screen glass */}
        <div className="relative flex aspect-[9/14] w-full flex-col overflow-hidden bg-[#17120e] shadow-[inset_0_3px_12px_rgba(0,0,0,0.85)] sm:aspect-[9/14.5]">
          {/* Upper ~68%: Portrait live camera viewfinder */}
          <div className="relative flex-1 overflow-hidden bg-[#1c1612]">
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

            {/* Minimal floating top overlay inside tablet glass: shot counter + icon pills */}
            <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-[#f8f1e2] uppercase backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className={cx(
                    "size-1.5 rounded-full",
                    cameraStatus === "live" ? "bg-[#f4b342] shadow-[0_0_6px_#f4b342]" : "bg-[#9c8c7b]",
                  )}
                />
                <span>
                  {capturedCount}/{requiredCount}
                </span>
              </span>

              <div className="pointer-events-auto flex items-center gap-1">
                {cameraStatus === "live" && (
                  <>
                    <button
                      type="button"
                      onClick={onToggleMirror}
                      aria-pressed={mirrored}
                      aria-label={mirrored ? "Mirror preview on" : "Mirror preview off"}
                      title="Mirror"
                      className={cx(
                        "grid size-7 place-items-center rounded-full backdrop-blur-sm transition",
                        mirrored ? "bg-[#f7efe0] text-[#22160d]" : "bg-black/50 text-[#f8f1e2] hover:bg-black/70",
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
                      className="grid size-7 place-items-center rounded-full bg-black/50 text-[#f8f1e2] backdrop-blur-sm transition hover:bg-black/70"
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 7.5A6 6 0 0 1 15 6l1-1v3.5h-3.5l1.2-1.2" />
                        <path d="M15.5 12.5A6 6 0 0 1 5 14l-1 1v-3.5h3.5l-1.2 1.2" />
                      </svg>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={isCountingDown || isPrinting}
                  onClick={() => bulkInputRef.current?.click()}
                  aria-label="Upload photos from gallery"
                  title="Upload photos"
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-black/55 px-2.5 text-[10.5px] font-medium text-[#f8f1e2] backdrop-blur-sm transition hover:bg-black/75 disabled:opacity-45"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13V4.5m0 0L6.8 7.7M10 4.5l3.2 3.2" />
                    <path d="M4 13.5v1.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
                  </svg>
                  <span>Upload</span>
                </button>
              </div>
            </div>

            {/* Standby / camera-off overlay inside portrait viewfinder */}
            {cameraStatus !== "live" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#35271d,#19120d_82%)] px-4 pt-8 pb-4 text-center text-[#f7eedf]">
                <div className="mb-2.5 grid size-11 place-items-center rounded-full border border-[#a78655]/55 bg-[#291e15]">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 text-[#e8d2ae]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8a2 2 0 0 1 2-2h2l1.4-2h5.2L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                    <circle cx="12" cy="12.5" r="3.2" />
                  </svg>
                </div>
                <p className="font-hand text-[24px] leading-[1.05] font-bold text-[#fdf6e9]">
                  {cameraStatus === "requesting"
                    ? "waking up the lens…"
                    : cameraStatus === "denied"
                      ? "camera paused"
                      : cameraStatus === "unavailable"
                        ? "gallery mode"
                        : "step in & smile"}
                </p>
                <p className="mt-1 max-w-[200px] text-[11.5px] leading-snug text-[#cbb79b]">
                  {cameraError ?? `Snap ${requiredCount} poses together or drop in favorite photos.`}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                  {cameraSupported && cameraStatus !== "requesting" && (
                    <button
                      type="button"
                      onClick={onEnableCamera}
                      className="inline-flex min-h-9 items-center rounded-[7px] bg-[#f7eedb] px-3 py-1.5 text-[12px] font-semibold text-[#23170e] shadow-sm transition hover:bg-[#fffaf0]"
                    >
                      Turn on camera
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isCountingDown || isPrinting}
                    onClick={() => bulkInputRef.current?.click()}
                    className="inline-flex min-h-9 items-center rounded-[7px] border border-[#bfa47a]/60 bg-[#2f2217] px-3 py-1.5 text-[12px] font-medium text-[#f7eedb] transition hover:bg-[#412f20] disabled:opacity-50"
                  >
                    Pick photos
                  </button>
                </div>
              </div>
            )}

            {/* Giant bold white countdown centered right over the portrait viewfinder (exact Ref #5!) */}
            {phase === BoothPhase.Countdown && countdownSeconds !== null && (
              <div
                role="status"
                aria-live="assertive"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/20"
              >
                <span
                  key={`${activeSlotIndex ?? 0}-${countdownSeconds}`}
                  className="font-sans text-[82px] leading-none font-bold text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]"
                >
                  {countdownSeconds}
                </span>
                <span className="mt-1 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#fff6e6] uppercase">
                  Pose {(activeSlotIndex ?? 0) + 1}/{requiredCount}
                </span>
              </div>
            )}

            {/* Crisp white shutter flash */}
            <div
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-0 bg-[#fffdf8] transition-opacity duration-200 motion-reduce:transition-none",
                flashing ? "opacity-95" : "opacity-0",
              )}
            />
          </div>

          {/* Lower ~32%: Antique-Gold Vintage Ornamental Plaque (straight from Ref #5!) */}
          <div className="relative flex h-[31%] min-h-[112px] flex-col items-center justify-center bg-[linear-gradient(160deg,#ad8941_0%,#95722e_55%,#7f5f23_100%)] px-3 py-3 text-center">
            {/* Fine vintage gold filigree inner frame lines */}
            <svg
              viewBox="0 0 240 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] text-[#dfca8e]/55"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <rect x="3" y="3" width="234" height="94" rx="2" />
              <rect x="7" y="7" width="226" height="86" rx="1" strokeDasharray="3 3" opacity="0.6" />
              <path d="M7 22 Q16 22 16 7" />
              <path d="M233 22 Q224 22 224 7" />
              <path d="M7 78 Q16 78 16 93" />
              <path d="M233 78 Q224 78 224 93" />
            </svg>

            {/* Centered vintage cream scalloped ticket button: • GET RECEIPT • */}
            <button
              type="button"
              disabled={isPrinting}
              onClick={handlePlaquePress}
              className={cx(
                "relative z-10 inline-flex min-h-10 items-center justify-center gap-2 rounded-[5px] border-[1.5px] border-[#6b501d] bg-[#f7f2e3] px-5 py-2 font-serif text-[13px] font-bold tracking-[0.14em] text-[#4c3814] uppercase shadow-[0_4px_12px_rgba(36,22,4,0.35),inset_0_0_0_2px_#f7f2e3,inset_0_0_0_3px_rgba(149,114,46,0.32)] transition hover:bg-[#fffcf2] active:translate-y-px disabled:opacity-65",
              )}
            >
              <span aria-hidden="true" className="text-[10px] opacity-65">
                •
              </span>
              <span>{plaqueLabel}</span>
              <span aria-hidden="true" className="text-[10px] opacity-65">
                •
              </span>
            </button>

            {/* Tiny quick retake / status cue below plaque button */}
            {cameraStatus === "live" && readyToPrint && !isCountingDown && !isPrinting && (
              <button
                type="button"
                onClick={onStartCapture}
                className="relative z-10 mt-1.5 font-mono text-[10px] tracking-[0.1em] text-[#f8e8c1]/90 uppercase underline decoration-[#f8e8c1]/50 underline-offset-2 hover:text-white"
              >
                retake poses
              </button>
            )}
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
