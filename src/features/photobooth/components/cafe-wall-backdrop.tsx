"use client";

import { cx } from "@/components/shared/ui";

type PinnedStrip = {
  readonly id: string;
  readonly className: string;
  readonly rotate: string;
  readonly variant: "thermal" | "ticket" | "bow" | "vinyl";
};

const PINNED_STRIPS: readonly PinnedStrip[] = [
  { id: "left-1", className: "left-[3%] top-12 hidden xl:block", rotate: "-rotate-[6deg]", variant: "thermal" },
  { id: "left-2", className: "left-[9%] top-6 hidden 2xl:block", rotate: "rotate-[4deg]", variant: "ticket" },
  { id: "left-3", className: "left-[2%] top-[340px] hidden xl:block", rotate: "rotate-[5deg]", variant: "bow" },
  { id: "right-1", className: "right-[3%] top-10 hidden xl:block", rotate: "rotate-[6deg]", variant: "vinyl" },
  { id: "right-2", className: "right-[9%] top-8 hidden 2xl:block", rotate: "-rotate-[4deg]", variant: "thermal" },
  { id: "right-3", className: "right-[2%] top-[330px] hidden xl:block", rotate: "-rotate-[5deg]", variant: "ticket" },
];

function MiniPinnedStrip({ strip }: { strip: PinnedStrip }) {
  const surface =
    strip.variant === "ticket"
      ? "bg-[#5e1119] border-[#430a10] text-[#f6e8d4]"
      : strip.variant === "vinyl"
        ? "bg-[#1e1d20] border-[#111013] text-[#e5e2dc]"
        : "bg-[#faf5ea] border-[#d9ccb7] text-[#3a2a1d]";

  const cell =
    strip.variant === "ticket"
      ? "bg-[#380b10]"
      : strip.variant === "vinyl"
        ? "bg-[#302e34]"
        : "bg-[#d8cfc2]";

  return (
    <div
      className={cx(
        "pointer-events-none absolute w-[76px] select-none opacity-65 transition-opacity",
        strip.className,
        strip.rotate,
      )}
    >
      {/* Translucent masking tape strip pinning top edge */}
      <div className="mx-auto -mb-2 h-3.5 w-10 rotate-[-2deg] rounded-[1px] bg-[#eadbc1]/90 shadow-[0_1px_2px_rgba(62,38,18,0.16)]" />
      <div className={cx("rounded-[3px] border p-1.5 shadow-[0_10px_22px_-12px_rgba(48,28,12,0.4)]", surface)}>
        <div className="flex flex-col gap-1">
          <div className={cx("h-9 w-full rounded-[1px]", cell)} />
          <div className={cx("h-9 w-full rounded-[1px]", cell)} />
          <div className={cx("h-9 w-full rounded-[1px]", cell)} />
        </div>
        <div className="mt-1.5 flex items-center justify-center">
          <span className="h-[3px] w-8 rounded-full bg-current opacity-35" />
        </div>
      </div>
    </div>
  );
}

/**
 * Decorative warm cream café wall pinned with subtle sample photostrips around the wooden cabinet.
 * Purely ambient (`aria-hidden`), hidden on small viewports so mobile 375px stays uncluttered.
 */
export function CafeWallBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft warm lamp vignette across the cream plaster wall */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_14%,rgba(255,250,240,0.88)_0%,rgba(245,237,224,0)_66%)]" />
      {PINNED_STRIPS.map((strip) => (
        <MiniPinnedStrip key={strip.id} strip={strip} />
      ))}
    </div>
  );
}
