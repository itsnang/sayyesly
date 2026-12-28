"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { cx } from "@/components/shared/ui";
import { useLocale } from "@/lib/i18n";
import type { InviteFormValues } from "../../../schemas";
import type { ThemeChoice } from "../../../server/theme-choices";
import { getOccasionPresets, occasionPresetPatch, type OccasionPreset, type OccasionPresetId } from "../../../utils/occasion-presets";

type OccasionPresetsProps = {
  themes: ThemeChoice[];
};

/**
 * 1-tap Occasion Preset chips at the top of the studio editor: prefill the
 * question, note, part of day, Plan/Stops, and (when relevant & offered) Theme.
 */
export function OccasionPresets({ themes }: OccasionPresetsProps) {
  const { locale, isKhmer, t } = useLocale();
  const { setValue } = useFormContext<InviteFormValues>();
  const [selectedId, setSelectedId] = useState<OccasionPresetId | null>(null);
  const availableThemeIds = themes.map((theme) => theme.id);
  const presets = getOccasionPresets(locale);
  const khmerText = isKhmer ? "font-[family-name:var(--font-khmer)] tracking-normal" : "";

  function applyPreset(preset: OccasionPreset) {
    const patch = occasionPresetPatch(preset, availableThemeIds, locale);
    const opts = { shouldDirty: true, shouldValidate: true } as const;
    setValue("question", patch.question, opts);
    setValue("message", patch.message, opts);
    setValue("timeOfDay", patch.timeOfDay, opts);
    setValue("planPlace", patch.planPlace, opts);
    setValue("planActivity", patch.planActivity, opts);
    setValue("planDressCode", patch.planDressCode, opts);
    setValue("planNotes", patch.planNotes, opts);
    setValue("planTitle", patch.planTitle, opts);
    setValue("planStops", patch.planStops, opts);
    if (patch.themeId) {
      setValue("themeId", patch.themeId, opts);
    }
    setSelectedId(preset.id);
  }

  return (
    <div className={cx("border-b border-ink/10 px-5 pt-4 pb-4", khmerText)}>
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <h2 className="text-[12.5px] font-medium text-muted">{t.occasionPresets.quickStartHeading}</h2>
        <span className="text-[12px] text-faint">{t.occasionPresets.oneTapFill}</span>
      </div>
      <div role="group" aria-label={t.occasionPresets.groupAria} className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = selectedId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => applyPreset(preset)}
              className={cx(
                "cursor-pointer rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose",
                active
                  ? "border-ink bg-ink text-white"
                  : "border-ink/15 bg-surface text-ink hover:border-ink/35 hover:bg-surface/80",
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
