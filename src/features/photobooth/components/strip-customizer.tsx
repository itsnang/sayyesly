"use client";

import { cx } from "@/components/shared/ui";
import { FilmLookId, type FrameId, type StripField } from "../enums";
import type { StripMeta } from "../types";
import { getFilmLookSpec } from "../utils/film-looks";
import { getFrameTextFields } from "../utils/strip-fields";
import { ALL_FILM_LOOK_IDS, ALL_FRAME_IDS, getFrameSpec } from "../utils/strip-layout";
import { FrameMiniature } from "./frame-miniature";

type StripCustomizerProps = {
  frameId: FrameId;
  filmLookId: FilmLookId;
  /** Fully resolved (defaults filled, sanitized) values shown in the inputs. */
  values: StripMeta;
  busy: boolean;
  onSelectFrame: (frameId: FrameId) => void;
  onSelectFilmLook: (filmLookId: FilmLookId) => void;
  onChangeField: (field: StripField, value: string) => void;
};

const LOOK_SWATCH: Readonly<Record<FilmLookId, string>> = {
  [FilmLookId.WarmNatural]: "linear-gradient(135deg,#f3cf9f,#d49a64)",
  [FilmLookId.VintageBw]: "linear-gradient(135deg,#e8e6e2,#6e6c69)",
  [FilmLookId.ThermalReceipt]: "linear-gradient(135deg,#f4efe4,#1f1d1a)",
  [FilmLookId.SoftKodachrome]: "linear-gradient(135deg,#f0b27a,#b8532f)",
};

const GROUP_LABEL = "font-mono text-[10.5px] tracking-[0.12em] text-[#6d553c] uppercase";

export function StripCustomizer({
  frameId,
  filmLookId,
  values,
  busy,
  onSelectFrame,
  onSelectFilmLook,
  onChangeField,
}: StripCustomizerProps) {
  const fields = getFrameTextFields(frameId);
  const frameSpec = getFrameSpec(frameId);

  return (
    <section aria-label="Customize strip" className="flex min-w-0 flex-col divide-y divide-[#e4d8c2]">
      <div className="min-w-0 p-3.5 sm:p-4">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <h2 className={GROUP_LABEL}>Frame</h2>
          <p className="truncate font-hand text-[17px] leading-none text-[#3a2515]">
            {frameSpec.name} ({frameSpec.shotCount} photos)
          </p>
        </div>
        <div
          role="group"
          aria-label="Strip frame"
          className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {ALL_FRAME_IDS.map((id) => {
            const spec = getFrameSpec(id);
            const selected = id === frameId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                aria-label={`${spec.name}, ${spec.tagline}`}
                disabled={busy}
                onClick={() => onSelectFrame(id)}
                className={cx(
                  "flex w-[94px] shrink-0 snap-start flex-col items-center gap-1 rounded-[9px] border-[1.5px] px-1.5 pt-1.5 pb-1.5 transition active:translate-y-px disabled:opacity-50 sm:w-auto sm:min-w-0",
                  selected
                    ? "border-[#26180e] bg-[#fffdf8] shadow-[0_2px_0_#9b7a52]"
                    : "border-[#dcd0b8] bg-[#f4ede0]/75 hover:bg-[#fbf7ee]",
                )}
              >
                <FrameMiniature frameId={id} className="h-[56px] w-auto" />
                <span className="w-full truncate text-center text-[11px] leading-tight font-semibold text-[#2d1c0f]">
                  {spec.shortName}
                </span>
                <span className="font-mono text-[9.5px] leading-none text-[#7b654d]">
                  {spec.shotCount} photos
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 p-3.5 sm:p-4">
        <h2 className={cx(GROUP_LABEL, "mb-2.5")}>Film look</h2>
        <div role="group" aria-label="Film look" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ALL_FILM_LOOK_IDS.map((id) => {
            const selected = id === filmLookId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                disabled={busy}
                onClick={() => onSelectFilmLook(id)}
                className={cx(
                  "flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-[8px] border-[1.5px] px-2.5 py-1.5 text-[12.5px] leading-[1.1] font-semibold transition active:translate-y-px disabled:opacity-50",
                  selected
                    ? "border-[#26180e] bg-[#26180e] text-[#fdf7ec]"
                    : "border-[#c7b392] bg-[#fffdf8] text-[#2d1c0f] hover:bg-[#f4ecdc]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 rounded-[3px] border border-black/25"
                  style={{ background: LOOK_SWATCH[id] }}
                />
                <span className="min-w-0 text-center">{getFilmLookSpec(id).name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 p-3.5 sm:p-4">
        <h2 className={cx(GROUP_LABEL, "mb-2.5")}>Text</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {fields.map((field) => {
            const inputId = `booth-field-${frameId}-${field.key}`;
            const wide = fields.length <= 2;
            return (
              <div key={field.key} className={cx("min-w-0", wide && "col-span-2")}>
                <label htmlFor={inputId} className="mb-1 block text-[11.5px] font-semibold text-[#3a2515]">
                  {field.label}
                </label>
                <input
                  id={inputId}
                  type="text"
                  value={values[field.key]}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  autoComplete="off"
                  onChange={(event) => onChangeField(field.key, event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-[8px] border border-[#cbb99a] bg-[#fffdf8] px-3 py-1.5 text-[16px] text-[#241911] shadow-[inset_0_1px_2px_rgba(45,28,12,0.05)] placeholder:text-[#a69580] focus:border-[#2d1c0f] focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
