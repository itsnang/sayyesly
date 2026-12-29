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

const GROUP_LABEL = "font-mono text-[11px] tracking-[0.1em] text-[#3a2515] uppercase";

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
    <section
      aria-label="Customize your strip"
      className="flex min-w-0 flex-col gap-4 rounded-[16px] border border-[#84572f]/55 bg-[#b9824c]/30 p-3 shadow-[inset_0_2px_10px_rgba(72,41,16,0.16)] sm:p-4"
    >
      <div className="min-w-0">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 className={GROUP_LABEL}>Frame</h2>
          <p className="truncate font-hand text-[17px] leading-none text-[#3a2515]">
            {frameSpec.name} · {frameSpec.shotCount} shots
          </p>
        </div>
        <div role="group" aria-label="Strip frame" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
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
                  "flex min-w-0 flex-col items-center gap-1 rounded-[11px] border-[1.5px] px-1 pt-1.5 pb-1 transition active:translate-y-px disabled:opacity-50",
                  selected
                    ? "border-[#26180e] bg-[#fbf3e2] shadow-[0_3px_0_#7d5430]"
                    : "border-[#7a5330]/60 bg-[#e3c598]/55 hover:bg-[#f0dcb8]",
                )}
              >
                <FrameMiniature frameId={id} className="h-[58px] w-auto" />
                <span className="w-full truncate text-center text-[11px] leading-tight font-semibold text-[#2d1c0f]">
                  {spec.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        <h2 className={cx(GROUP_LABEL, "mb-2")}>Film look</h2>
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
                  "flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-1.5 text-[12.5px] leading-[1.1] font-semibold transition active:translate-y-px disabled:opacity-50",
                  selected
                    ? "border-[#26180e] bg-[#26180e] text-[#fdf7ec]"
                    : "border-[#7a5330]/60 bg-[#fbf3e2] text-[#2d1c0f] hover:bg-[#fffaf0]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 rounded-full border border-black/25"
                  style={{ background: LOOK_SWATCH[id] }}
                />
                <span className="min-w-0 text-center">{getFilmLookSpec(id).name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        <h2 className={cx(GROUP_LABEL, "mb-2")}>Your words</h2>
        <div className="grid grid-cols-2 gap-2">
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
                  className="min-h-11 w-full min-w-0 rounded-[9px] border-[1.5px] border-[#6a4525] bg-[#fbf6ec] px-3 py-1.5 text-[16px] text-[#241911] shadow-[inset_0_1px_3px_rgba(45,28,12,0.12)] placeholder:text-[#a69580] focus:border-[#2d1c0f] focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
