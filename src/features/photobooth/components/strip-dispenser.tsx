"use client";

import Image from "next/image";
import { cx } from "@/components/shared/ui";
import { BoothPhase, FrameId } from "../enums";

type StripDispenserProps = {
  phase: BoothPhase;
  frameId: FrameId;
  frameName: string;
  /** True while the dispensed strip is being re-rendered for a new frame, look or text. */
  refreshing: boolean;
  printedDataUrl: string | null;
  stripWidth: number;
  stripHeight: number;
  stripRevealed: boolean;
  printCount: number;
  onInspectStrip?: (() => void) | undefined;
};

/** Hand-drawn star-crowned smiley doodle from Ref #5's circular cream sticker! */
function StarSmileyDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Slightly imperfect hand-drawn circle face */}
      <path d="M32 14c11.5-.3 20.5 8.2 20 19.6-.5 11.4-9.8 19.8-20.8 19.4-11-.4-19.5-9.2-19-20.2.5-10.5 8.6-18.5 19.8-18.8Z" />
      {/* Tiny off-center hand-inked star perched on upper-left brow */}
      <path
        d="M20.5 9.5l2.2 4.7 5.2.6-3.8 3.6 1 5.1-4.6-2.5-4.6 2.5 1-5.1-3.8-3.6 5.2-.6 2.2-4.7Z"
        fill="#f6f2e4"
      />
      {/* Eyes + cute little smile */}
      <circle cx="26.5" cy="31" r="1.9" fill="currentColor" />
      <circle cx="38.5" cy="31" r="1.9" fill="currentColor" />
      <path d="M24.5 39c2.2 3.8 5.2 5.4 8 5.4s5.8-1.6 8-5.4" />
    </svg>
  );
}

/**
 * Right half of the Oak Wooden Café Box:
 * - Upper half: Matte cream paper circle sticker glued onto the oak panel
 *   reading `press "get receipt" and smile` with the hand-drawn star-smiley doodle.
 * - Lower half: Recessed horizontal carved-oak pill dispenser mouth where the
 *   printed photostrip physically slides out and drapes over the oak shelf below.
 *   Tapping the printed strip opens a full-resolution lightbox preview.
 */
export function StripDispenser({
  phase,
  frameId,
  frameName,
  refreshing,
  printedDataUrl,
  stripWidth,
  stripHeight,
  stripRevealed,
  printCount,
  onInspectStrip,
}: StripDispenserProps) {
  const isPrinting = phase === BoothPhase.Printing;
  const isPrinted = phase === BoothPhase.Printed && printedDataUrl !== null;
  const quoteLabel = frameId === FrameId.ThermalReceipt ? '"get receipt"' : '"get strip"';

  return (
    <div className="flex flex-col items-center justify-start pt-0 sm:pt-3">
      {/* Matte cream circle sticker — compact on mobile so the dispenser chute stays above/near the fold */}
      <div className="relative flex size-[132px] -rotate-[1.5deg] flex-col items-center justify-center rounded-full bg-[#f6f2e4] px-3 text-center text-[#1d1712] shadow-[0_6px_16px_-6px_rgba(44,24,8,0.34),inset_0_0_0_1px_rgba(120,96,68,0.16)] sm:size-[206px] sm:px-4">
        <p className="font-marker text-[15px] leading-[1.18] tracking-[0.01em] text-[#1d1712] sm:text-[22px] sm:leading-[1.2]">
          press
          <br />
          {quoteLabel}
          <br />
          and smile
        </p>
        <StarSmileyDoodle className="mt-1 size-8 text-[#1d1712] sm:mt-1.5 sm:size-12" />
      </div>

      {/* Horizontal Carved-Oak Pill Dispenser Mouth */}
      <div className="relative mt-4 w-full max-w-[248px] sm:mt-10 sm:max-w-[266px]">
        {/* Beveled solid-oak recessed pill lip */}
        <div className="relative z-10 rounded-full border-[2px] border-[#6d4520] bg-[linear-gradient(180deg,#8b5c30_0%,#ba8953_46%,#d0a26c_100%)] p-[7px] shadow-[inset_0_2px_4px_rgba(44,24,8,0.55),0_2px_0_rgba(255,236,204,0.32)]">
          {/* Dark interior paper chute */}
          <div className="h-[22px] w-full rounded-full bg-[#170e07] shadow-[inset_0_6px_10px_rgba(0,0,0,0.95)]" />
        </div>

        {/* Hanging Paper Strip — on desktop drapes freely over the oak frame & shelf; on mobile flows cleanly */}
        <div
          className={cx(
            "relative z-30 -mt-[19px] flex justify-center overflow-hidden px-4 pt-0 pb-3 sm:pb-4",
            isPrinted && "sm:absolute sm:inset-x-0 sm:top-[28px] sm:mt-0 sm:pb-6",
          )}
        >
          {isPrinted && printedDataUrl ? (
            <div
              key={printCount}
              className={cx(
                "w-full max-w-[200px] origin-top transition-[transform,opacity] duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:max-w-[184px]",
                stripRevealed ? "translate-y-0" : "-translate-y-[82%]",
                refreshing && "opacity-70",
              )}
            >
              {/* Soft shadow cast by the wooden lip onto the top of the emerging paper */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 -mb-2.5 h-3 w-full bg-gradient-to-b from-black/35 to-transparent"
              />
              <button
                type="button"
                onClick={onInspectStrip}
                aria-label={`Inspect full-size ${frameName} photostrip`}
                className="group relative block w-full cursor-zoom-in rounded-b-[2px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#26180e]"
              >
                <Image
                  src={printedDataUrl}
                  alt={`Your printed ${frameName} photostrip`}
                  width={stripWidth}
                  height={stripHeight}
                  unoptimized
                  className="h-auto w-full rounded-b-[2px] shadow-[0_18px_34px_-12px_rgba(32,18,6,0.55),0_3px_8px_rgba(32,18,6,0.22)] transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <span className="pointer-events-none absolute right-2 bottom-2 rounded-[4px] bg-[#1e140c]/80 px-1.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#fdf6e8] uppercase opacity-90 transition sm:opacity-0 sm:group-hover:opacity-100">
                  Zoom
                </span>
              </button>
            </div>
          ) : (
            /* Subtle peeking thermal paper lip before first print */
            <div
              className={cx(
                "w-[164px] rounded-b-[2px] border-x border-b border-[#dfd6c0] bg-[linear-gradient(180deg,#ebe4d2_0%,#f7f3e6_32%,#fbf8ee_100%)] px-3 pt-2 pb-2.5 text-center shadow-[0_10px_18px_-10px_rgba(38,22,8,0.45)] transition-transform duration-500 motion-reduce:transition-none sm:w-[168px] sm:pt-2.5 sm:pb-3",
                isPrinting && "translate-y-2",
              )}
            >
              <StarSmileyDoodle className="mx-auto size-6 text-[#5b5245] opacity-70 sm:size-7" />
              <p className="mt-1 font-mono text-[9.5px] tracking-[0.1em] text-[#7c705f] uppercase">
                {isPrinting ? "Printing..." : "Ready"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
