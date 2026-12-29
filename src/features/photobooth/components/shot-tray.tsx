"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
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
  onClearSlot: (slotIndex: number) => void;
  onSwapSlots: (fromIndex: number, toIndex: number) => void;
};

type SlotCardProps = {
  index: number;
  total: number;
  shot: CapturedShot | null;
  active: boolean;
  cssFilter: string;
  cameraLive: boolean;
  busy: boolean;
  onRetake: () => void;
  onUpload: (file: File) => void;
  onClear: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
};

function SlotCard({
  index,
  total,
  shot,
  active,
  cssFilter,
  cameraLive,
  busy,
  onRetake,
  onUpload,
  onClear,
  onMoveLeft,
  onMoveRight,
}: SlotCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draggingOver, setDraggingOver] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onUpload(file);
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (busy) return;
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      if (!draggingOver) setDraggingOver(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDraggingOver(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDraggingOver(false);
    if (busy) return;
    const file = event.dataTransfer.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cx(
        "flex flex-col gap-1.5 rounded-[10px] border p-1.5 transition",
        draggingOver
          ? "border-[#26180e] bg-[#fffaf0] ring-2 ring-[#26180e]/25"
          : active
            ? "border-[#8c1b24] bg-[#fdf4ec] ring-2 ring-[#8c1b24]/30"
            : "border-[#d8cab0] bg-[#f5efe1]",
      )}
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[6px] bg-[#2a1f17]">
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
            className="flex h-full w-full flex-col items-center justify-center border border-dashed border-[#bfa888] bg-[#efe7d6] px-1 pt-3 text-center text-[#5c4832] transition hover:bg-[#e8dec9] disabled:opacity-50"
          >
            <span className="text-[11px] font-medium text-[#6f5a44]">
              {cameraLive ? "Take photo" : "Add photo"}
            </span>
          </button>
        )}

        <span className="pointer-events-none absolute top-1 left-1 rounded-[4px] bg-[#1e140c]/80 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#f4e4cb]">
          {String(index + 1).padStart(2, "0")}
        </span>

        {shot && (
          <button
            type="button"
            disabled={busy}
            onClick={onClear}
            aria-label={`Remove photo ${index + 1}`}
            title="Remove photo"
            className="absolute top-1 right-1 grid size-6 place-items-center rounded-[4px] bg-[#1e140c]/80 text-[13px] leading-none font-bold text-[#fdf6e8] transition hover:bg-[#781721] disabled:opacity-45"
          >
            ×
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        {cameraLive && (
          <button
            type="button"
            disabled={busy}
            onClick={onRetake}
            className="min-h-10 flex-1 rounded-[6px] border border-[#2d1c0f] bg-[#2d1c0f] px-1.5 py-1 text-[11px] font-semibold text-[#fdf7ec] transition hover:bg-[#442b17] disabled:opacity-45"
          >
            {shot ? "Retake" : "Take"}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cx(
            "min-h-10 rounded-[6px] border border-[#c8b596] bg-[#fffdf8] px-1.5 py-1 text-[11px] font-medium text-[#3b2918] transition hover:bg-[#f2e8d5] disabled:opacity-45",
            cameraLive ? "shrink-0" : "flex-1",
          )}
        >
          {shot ? "Swap" : "Upload"}
        </button>
      </div>

      {shot && total > 1 && (
        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            disabled={busy || index === 0}
            onClick={onMoveLeft}
            aria-label={`Move photo ${index + 1} earlier`}
            title="Move left"
            className="min-h-7 rounded-[5px] border border-[#d6c6aa] bg-[#faf6ec] text-[11px] font-semibold text-[#4d3822] transition hover:bg-[#efe6d2] disabled:opacity-35"
          >
            ←
          </button>
          <button
            type="button"
            disabled={busy || index === total - 1}
            onClick={onMoveRight}
            aria-label={`Move photo ${index + 1} later`}
            title="Move right"
            className="min-h-7 rounded-[5px] border border-[#d6c6aa] bg-[#faf6ec] text-[11px] font-semibold text-[#4d3822] transition hover:bg-[#efe6d2] disabled:opacity-35"
          >
            →
          </button>
        </div>
      )}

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
  onClearSlot,
  onSwapSlots,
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
          total={shots.length}
          shot={shot}
          active={activeSlotIndex === idx}
          cssFilter={cssFilter}
          cameraLive={cameraLive}
          busy={busy}
          onRetake={() => onRetakeSlot(idx)}
          onUpload={(file) => onUploadSlot(idx, file)}
          onClear={() => onClearSlot(idx)}
          onMoveLeft={() => onSwapSlots(idx, idx - 1)}
          onMoveRight={() => onSwapSlots(idx, idx + 1)}
        />
      ))}
    </div>
  );
}
