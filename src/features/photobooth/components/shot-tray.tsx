"use client";

import Image from "next/image";
import { useRef, type ChangeEvent } from "react";
import { cx } from "@/components/shared/ui";
import { FilmLookId } from "../enums";
import type { CapturedShot } from "../types";
import { FILM_LOOK_CATALOG } from "../utils/film-looks";

type ShotTrayProps = {
  shots: readonly (CapturedShot | null)[];
  activeSlotIndex: number | null;
  filmLookId: FilmLookId;
  cameraLive: boolean;
  busy: boolean;
  onRetakeSlot: (slotIndex: number) => void;
  onUploadSlot: (slotIndex: number, file: File) => void;
};

type SlotCardProps = {
  index: number;
  shot: CapturedShot | null;
  active: boolean;
  cssFilter: string;
  cameraLive: boolean;
  busy: boolean;
  onRetake: () => void;
  onUpload: (file: File) => void;
};

function SlotCard({
  index,
  shot,
  active,
  cssFilter,
  cameraLive,
  busy,
  onRetake,
  onUpload,
}: SlotCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onUpload(file);
    event.target.value = "";
  };

  return (
    <div
      className={cx(
        "flex flex-col gap-1.5 rounded-[12px] border p-1.5 transition",
        active
          ? "border-[#f3c56b] bg-[#3f2a18] ring-2 ring-[#f3c56b]/70"
          : "border-[#77502c]/70 bg-[#52351d]/45",
      )}
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[8px] bg-[#24170e]">
        {shot ? (
          <Image
            src={shot.dataUrl}
            alt={`Photobooth shot ${index + 1}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 30vw, 180px"
            className="object-cover"
            style={{ filter: cssFilter }}
          />
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => (cameraLive ? onRetake() : inputRef.current?.click())}
            className="flex h-full w-full flex-col items-center justify-center gap-1 border border-dashed border-[#a6835c]/60 text-center text-[#d8c1a3] transition hover:bg-[#312013] disabled:opacity-50"
          >
            <span className="font-mono text-[11px] font-bold tracking-[0.08em] uppercase">
              #{String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-[11px] text-[#bfa586]">
              {cameraLive ? "Tap to pose" : "Add photo"}
            </span>
          </button>
        )}

        <span className="pointer-events-none absolute top-1 left-1 rounded-[4px] bg-[#1e140c]/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#f4e4cb]">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="flex items-center gap-1">
        {cameraLive && (
          <button
            type="button"
            disabled={busy}
            onClick={onRetake}
            className="flex-1 rounded-[6px] bg-[#fdf4e4]/90 px-1.5 py-1 text-[11px] font-semibold text-[#2d1c0f] transition hover:bg-[#fffaf0] disabled:opacity-45"
          >
            {shot ? "Retake" : "Snap"}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cx(
            "rounded-[6px] border border-[#b99367]/60 bg-[#3a2515]/80 px-1.5 py-1 text-[11px] font-medium text-[#f5e7d0] transition hover:bg-[#4e331d] disabled:opacity-45",
            cameraLive ? "shrink-0" : "flex-1",
          )}
        >
          {shot ? "Swap" : "Upload"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label={`Upload photo for slot ${index + 1}`}
      />
    </div>
  );
}

export function ShotTray({
  shots,
  activeSlotIndex,
  filmLookId,
  cameraLive,
  busy,
  onRetakeSlot,
  onUploadSlot,
}: ShotTrayProps) {
  const cssFilter = FILM_LOOK_CATALOG[filmLookId].cssFilter;

  return (
    <div
      aria-label="Captured photo slots"
      className={cx(
        "grid gap-2",
        shots.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
      )}
    >
      {shots.map((shot, idx) => (
        <SlotCard
          key={idx}
          index={idx}
          shot={shot}
          active={activeSlotIndex === idx}
          cssFilter={cssFilter}
          cameraLive={cameraLive}
          busy={busy}
          onRetake={() => onRetakeSlot(idx)}
          onUpload={(file) => onUploadSlot(idx, file)}
        />
      ))}
    </div>
  );
}
