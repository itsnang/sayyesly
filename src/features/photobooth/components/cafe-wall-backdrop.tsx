"use client";

import Image from "next/image";
import { cx } from "@/components/shared/ui";

type WallReceipt = {
  readonly id: string;
  readonly src: string;
  readonly rotate: string;
  readonly offsetY: string;
  readonly desktopOnly?: boolean;
};

const TOP_WALL_RECEIPTS: readonly WallReceipt[] = [
  { id: "r1", src: "/themes/love-notes/date-cafe.png", rotate: "-rotate-[4deg]", offsetY: "translate-y-1", desktopOnly: true },
  { id: "r2", src: "/themes/love-notes/date-bouquet.png", rotate: "rotate-[2.5deg]", offsetY: "-translate-y-1" },
  { id: "r3", src: "/themes/lookbook/pastry-box.png", rotate: "-rotate-[2deg]", offsetY: "translate-y-1.5" },
  { id: "r4", src: "/themes/love-notes/date-letters.png", rotate: "rotate-[3.5deg]", offsetY: "translate-y-0" },
  { id: "r5", src: "/themes/love-notes/date-vinyl.png", rotate: "-rotate-[3deg]", offsetY: "translate-y-2" },
  { id: "r6", src: "/themes/lookbook/madeleines-tray.png", rotate: "rotate-[2deg]", offsetY: "-translate-y-0.5", desktopOnly: true },
  { id: "r7", src: "/themes/lookbook/cover-cake.png", rotate: "-rotate-[4.5deg]", offsetY: "translate-y-1", desktopOnly: true },
  { id: "r8", src: "/themes/love-notes/date-cafe.png", rotate: "rotate-[3deg]", offsetY: "translate-y-0.5", desktopOnly: true },
];

const SIDE_RECEIPTS_LEFT = [
  { id: "sl1", src: "/themes/love-notes/date-bouquet.png", top: "top-[165px]", rotate: "-rotate-[5deg]" },
  { id: "sl2", src: "/themes/lookbook/pastry-box.png", top: "top-[310px]", rotate: "rotate-[3.5deg]" },
] as const;

const SIDE_RECEIPTS_RIGHT = [
  { id: "sr1", src: "/themes/love-notes/date-vinyl.png", top: "top-[155px]", rotate: "rotate-[4.5deg]" },
  { id: "sr2", src: "/themes/love-notes/date-letters.png", top: "top-[305px]", rotate: "-rotate-[4deg]" },
] as const;

function TinyStarSmiley() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="mx-auto size-4 text-[#4a4339]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="14" cy="15" r="8.5" />
      <circle cx="11.2" cy="13.8" r="0.8" fill="currentColor" />
      <circle cx="16.8" cy="13.8" r="0.8" fill="currentColor" />
      <path d="M10.5 17.6c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2" />
      <path d="M14 3.5l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3 1-2.2z" fill="#f7f3e7" />
    </svg>
  );
}

function CurledThermalReceipt({ src, className }: { src: string; className?: string }) {
  return (
    <div
      className={cx(
        "relative w-[84px] shrink-0 rounded-[1px] border border-[#e3dcc8] bg-[linear-gradient(180deg,#f9f6eb_0%,#f4efe0_82%,#e9e2ce_100%)] px-1.5 pt-2 pb-2.5 shadow-[0_8px_14px_-8px_rgba(68,54,34,0.42)] sm:w-[96px]",
        className,
      )}
    >
      {/* Translucent scotch tape dot at top */}
      <div className="mx-auto -mt-3 mb-1.5 h-2.5 w-6 bg-[#ebe2cb]/85 shadow-[0_1px_1px_rgba(0,0,0,0.08)]" />
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#dcd6c8]">
        <Image
          src={src}
          alt=""
          fill
          sizes="96px"
          className="object-cover grayscale contrast-125 sepia-[0.18] opacity-70"
        />
      </div>
      <div className="mt-1.5 opacity-75">
        <TinyStarSmiley />
      </div>
    </div>
  );
}

/**
 * Pale butter-cream café wall decorated with curled monochrome thermal photo receipts
 * pinned across the top and sides behind the wooden photobooth cabinet (Ref #5).
 */
export function CafeWallBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Warm plaster café wall gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,252,240,0.85)_0%,rgba(243,239,224,0)_72%)]" />

      {/* Top row of curled thermal photo receipts taped across the wall */}
      <div className="mx-auto flex max-w-[1160px] items-start justify-center gap-3 px-2 pt-3 opacity-55 sm:gap-5 sm:pt-4">
        {TOP_WALL_RECEIPTS.map((receipt) => (
          <CurledThermalReceipt
            key={receipt.id}
            src={receipt.src}
            className={cx(receipt.rotate, receipt.offsetY, receipt.desktopOnly && "hidden md:block")}
          />
        ))}
      </div>

      {/* Left & right wall receipts peeking around the oak cabinet on wide screens */}
      {SIDE_RECEIPTS_LEFT.map((receipt) => (
        <div key={receipt.id} className={cx("absolute left-[2.5%] hidden opacity-55 xl:block", receipt.top)}>
          <CurledThermalReceipt src={receipt.src} className={receipt.rotate} />
        </div>
      ))}
      {SIDE_RECEIPTS_RIGHT.map((receipt) => (
        <div key={receipt.id} className={cx("absolute right-[2.5%] hidden opacity-55 xl:block", receipt.top)}>
          <CurledThermalReceipt src={receipt.src} className={receipt.rotate} />
        </div>
      ))}
    </div>
  );
}
