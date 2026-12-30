"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Field, Textarea } from "@/components/shared/ui";
import { StudioSection } from "../../../enums";
import type { InviteFormValues } from "../../../schemas";
import type { ThemeContent } from "../../../themes";
import { ImageField } from "../image-field";
import { PaidPerkCard, useStudioPerks } from "./photos-field";
import { Section } from "./section";
import { extrasTitle } from "./sections";
import { SongField } from "./song-field";

/** The note, picture and Song, whichever of them the selected Theme shows (nothing at all if none). */
export function ExtrasSection({ content, uploadsEnabled }: { content: ThemeContent; uploadsEnabled: boolean }) {
  const { register, control, setValue, formState } = useFormContext<InviteFormValues>();
  const { errors } = formState;
  const songUrl = useWatch({ control, name: "songUrl" });
  const studioPerks = useStudioPerks();
  if (!extrasTitle(content)) return null;

  const songLocked = !!studioPerks && !studioPerks.access.song;
  const hasStaleSong = songLocked && Boolean(songUrl?.trim());

  return (
    <Section id={StudioSection.Extras} content={content}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        {content.note && (
          <Field label="Note" optional error={errors.message?.message}>
            <Textarea {...register("message")} rows={2} placeholder={content.example.note} />
          </Field>
        )}
        {content.picture && (
          <Field label={content.picture.label} optional hint={`Leave empty for ${content.picture.whenEmpty}.`} error={errors.imageUrl?.message}>
            <Controller
              control={control}
              name="imageUrl"
              render={({ field }) => <ImageField value={field.value} onChange={field.onChange} uploadsEnabled={uploadsEnabled} />}
            />
          </Field>
        )}
        {content.song &&
          (songLocked && studioPerks ? (
            <div>
              <p className="mb-2 flex items-baseline gap-2 text-[14px] font-medium text-ink">
                Song <span className="text-[12.5px] font-normal text-faint">optional</span>
              </p>
              <PaidPerkCard
                perkLabel="Background song"
                description="Add a looping 15s, 30s, or 60s song with any $0.99 theme or bundle."
                perks={studioPerks}
                staleNotice={hasStaleSong ? "Songs aren't included on the free Kitten Soft theme, so this won't be saved." : undefined}
                staleActionLabel={hasStaleSong ? "Clear song" : undefined}
                onClearStale={
                  hasStaleSong
                    ? () => {
                        setValue("songUrl", "", { shouldDirty: true });
                      }
                    : undefined
                }
              />
            </div>
          ) : (
            <div>
              <SongField />
              {studioPerks?.access.grandfatheredSong && (
                <p className="mt-2 text-[12.5px] leading-snug text-muted">
                  Kept from your earlier invite. New free invites need a paid theme to add a song.
                </p>
              )}
            </div>
          ))}
      </div>
    </Section>
  );
}
