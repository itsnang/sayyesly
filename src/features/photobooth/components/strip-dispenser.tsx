"use client";

import Image from "next/image";
import { cx } from "@/components/shared/ui";
import { BoothPhase } from "../enums";

type StripDispenserProps = {
  phase: BoothPhase;
  readyToPrint: boolean;
  capturedCount: number;
  requiredCount: number;
  frameName: string;
  /** True while the dispensed strip is being re-rendered for a new frame, look or text. */
  refreshing: boolean;
  printedDataUrl: string | null;
  stripWidth: number;
  stripHeight: number;
  stripRevealed: boolean;
  printCount: number;
  saveFeedback: string | null;
  handingOff: boolean;
  onPrint: () => void;
  onDownload: () => void;
  onShare: () => void;
  onUseInInvite: () => void;
  onReset: () => void;
};

function HandDrawnSmiley({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="32" cy="32" r="24" />
      <circle cx="24" cy="26" r="2.2" fill="currentColor" />
      <circle cx="40" cy="26" r="2.2" fill="currentColor" />
      <path d="M21 36.5c2.8 5.2 7.2 7.5 11 7.5s8.2-2.3 11-7.5" />
    </svg>
  );
}

export function StripDispenser({
  phase,
  readyToPrint,
  capturedCount,
  requiredCount,
  frameName,
  refreshing,
  printedDataUrl,
  stripWidth,
  stripHeight,
  stripRevealed,
  printCount,
  saveFeedback,
  handingOff,
  onPrint,
  onDownload,
  onShare,
  onUseInInvite,
  onReset,
}: StripDispenserProps) {
  const isPrinting = phase === BoothPhase.Printing;
  const isPrinted = phase === BoothPhase.Printed && printedDataUrl !== null;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Hand-lettered circular café booth sign */}
      <div className="relative flex size-36 -rotate-2 flex-col items-center justify-center rounded-full border-[1.5px] border-[#3d291a] bg-[#fbf5e8] px-3 text-center text-[#241911] shadow-[0_6px_16px_rgba(45,26,10,0.22)]">
        <HandDrawnSmiley className="mb-1 size-9 text-[#241911]" />
        <p className="font-hand text-[20px] leading-[1.02] font-bold">
          press &ldquo;get strip&rdquo;
          <br />
          &amp; smile
        </p>
      </div>

      {/* Tactile wooden push button: "Get strip" */}
      <div className="w-full max-w-[260px] rounded-[16px] border-2 border-[#5c3a1c] bg-[#442a14] p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)]">
        <button
          type="button"
          disabled={!readyToPrint || isPrinting}
          onClick={onPrint}
          className={cx(
            "flex min-h-12 w-full items-center justify-center gap-2 rounded-[11px] border-2 px-4 py-2.5 text-[16px] font-bold tracking-[0.01em] transition",
            readyToPrint && !isPrinting
              ? "border-[#2f1d10] bg-[#fbf3e2] text-[#24170d] shadow-[0_4px_0_#7d5430] hover:bg-[#fffaf0] active:translate-y-[3px] active:shadow-[0_1px_0_#7d5430]"
              : "cursor-not-allowed border-[#5e4026] bg-[#967350]/60 text-[#e7d6be]/80",
          )}
        >
          {isPrinting ? (
            <span>Printing strip…</span>
          ) : readyToPrint ? (
            <span>{isPrinted ? "Reprint strip" : "Get strip"}</span>
          ) : (
            <span className="text-[14px]">
              Get strip ({capturedCount}/{requiredCount})
            </span>
          )}
        </button>
      </div>

      {/* Wooden print-dispenser slot where the thermal strip physically slides out */}
      <div className="w-full max-w-[290px]">
        <div className="mx-auto flex items-center justify-between px-2 pb-1 font-mono text-[10px] tracking-[0.12em] text-[#4c3018] uppercase">
          <span>Print Dispenser</span>
          <span>{isPrinted ? "Ready" : isPrinting ? "Printing" : "Slot"}</span>
        </div>

        {/* Slotted wood mouth */}
        <div className="relative rounded-[12px] border-2 border-[#5b391b] bg-[#2a1b10] px-3 pt-2.5 pb-2 shadow-[inset_0_5px_12px_rgba(0,0,0,0.75),0_2px_0_rgba(255,236,208,0.3)]">
          {/* Dark paper chute line */}
          <div
            aria-hidden="true"
            className="h-2.5 w-full rounded-full bg-[#120b06] shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]"
          />

          {/* Dispensed strip chute container */}
          <div className="relative -mt-1 overflow-hidden px-1.5 pt-1 pb-2">
            {isPrinted && printedDataUrl ? (
              <div
                key={printCount}
                className={cx(
                  "mx-auto w-full max-w-[232px] transition-[transform,opacity] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  stripRevealed ? "translate-y-0" : "-translate-y-[74%]",
                  refreshing && "opacity-70",
                )}
              >
                <Image
                  src={printedDataUrl}
                  alt={`Your printed ${frameName} photostrip`}
                  width={stripWidth}
                  height={stripHeight}
                  unoptimized
                  className="h-auto w-full rounded-[3px] shadow-[0_14px_28px_-10px_rgba(18,10,4,0.6)]"
                />
              </div>
            ) : (
              <div className="mx-auto mt-1 flex min-h-[118px] max-w-[220px] flex-col items-center justify-center rounded-b-[6px] border border-dashed border-[#7a5a3a]/60 bg-[#f6f0e4]/10 px-4 py-5 text-center">
                <p className="font-mono text-[11px] leading-relaxed tracking-[0.06em] text-[#d6be9c] uppercase">
                  {isPrinting ? "Feeding photo paper…" : "Your printed strip slides out here"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Save / Share actions once printed */}
        {isPrinted && (
          <div className="mt-3.5 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-[#26180e] bg-[#26180e] px-3 py-2 text-[13.5px] font-semibold text-[#fdf7ec] transition hover:bg-[#3b2616] active:translate-y-px"
              >
                <span>Save PNG</span>
              </button>
              <button
                type="button"
                onClick={onShare}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-[#3d291a] bg-[#fdf7ec] px-3 py-2 text-[13.5px] font-semibold text-[#26180e] transition hover:bg-[#fffdf9] active:translate-y-px"
              >
                <span>Share</span>
              </button>
            </div>

            {saveFeedback && (
              <p role="status" aria-live="polite" className="text-center font-mono text-[11.5px] text-[#3a2515]">
                {saveFeedback}
              </p>
            )}

            {/* Primary viral bridge: carry this freshly printed strip straight into a new Invite */}
            <button
              type="button"
              disabled={handingOff || refreshing}
              onClick={onUseInInvite}
              className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-[#5e1119] bg-[#781721] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#fdf7ec] shadow-[0_6px_16px_-8px_rgba(94,17,25,0.65)] transition hover:bg-[#8d1c28] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-65"
            >
              <span>{handingOff ? "Preparing your strip…" : "Use this strip in a date invite →"}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="mt-0.5 py-1 text-center text-[12.5px] font-medium text-[#4a3019] underline decoration-[#4a3019]/40 underline-offset-4 transition hover:text-[#24160b]"
            >
              Clear shots &amp; start fresh
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
