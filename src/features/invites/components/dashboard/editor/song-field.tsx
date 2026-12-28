"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { chipClass, cx, Field, Input } from "@/components/shared/ui";
import type { InviteFormValues } from "../../../schemas";
import { DEFAULT_SONG_LENGTH, songFromUrl } from "../../../utils/song";
import { findTestedSong, TESTED_SONGS, type TestedSong, testedSongUrl } from "../../../utils/tested-songs";
import { SongDetails } from "./song-details";
import { SongPartPicker } from "./song-part-picker";

/**
 * The Song: 1-tap embed-verified picks alongside a custom YouTube link, what
 * it is, and the part that plays. Pasting a different song starts its part from
 * the beginning again; picking a tested clip applies its tuned start and length.
 */
export function SongField() {
  const { register, control, setValue, formState } = useFormContext<InviteFormValues>();
  const [songUrl, songStart, songLength] = useWatch({ control, name: ["songUrl", "songStart", "songLength"] });
  const inputId = useId();
  const song = songFromUrl(songUrl);
  const songId = song?.id ?? null;
  const activeTested = findTestedSong(songUrl);

  const lastSongId = useRef(songId);
  useEffect(() => {
    if (songId && lastSongId.current && songId !== lastSongId.current) setValue("songStart", 0, { shouldDirty: true });
    lastSongId.current = songId ?? lastSongId.current;
  }, [songId, setValue]);

  // `byCreator` is false when the picker only moved a saved part to fit the song: not a change to save.
  const setPart = useCallback(
    (start: number, length: number, byCreator: boolean) => {
      setValue("songStart", start, { shouldDirty: byCreator });
      setValue("songLength", length, { shouldDirty: byCreator });
    },
    [setValue],
  );

  function clearSong() {
    lastSongId.current = null;
    setValue("songUrl", "", { shouldDirty: true, shouldValidate: true });
    setValue("songStart", 0, { shouldDirty: true });
    setValue("songLength", DEFAULT_SONG_LENGTH, { shouldDirty: true });
  }

  function selectTested(picked: TestedSong) {
    if (activeTested?.id === picked.id) {
      clearSong();
      return;
    }
    // Mark the id ahead of the render so the custom-paste effect keeps the curated start offset.
    lastSongId.current = picked.id;
    setValue("songUrl", testedSongUrl(picked), { shouldDirty: true, shouldValidate: true });
    setValue("songStart", picked.start, { shouldDirty: true });
    setValue("songLength", picked.length, { shouldDirty: true });
  }

  return (
    // `htmlFor`: the pickers live in this field, and their clicks mustn't focus the link box.
    <Field
      label="Song"
      optional
      htmlFor={inputId}
      hint="Plays in the background once they tap. Pick a tested clip or paste any YouTube link."
      error={formState.errors.songUrl?.message}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-muted">Tested clips · 1-tap</span>
            {songUrl && (
              <button
                type="button"
                onClick={clearSong}
                className="text-[12px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <div role="group" aria-label="Tested romantic songs" className="grid grid-cols-2 gap-1.5">
            {TESTED_SONGS.map((item) => {
              const selected = activeTested?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectTested(item)}
                  className={chipClass(selected, "flex min-w-0 flex-col items-start gap-0.5 px-2.5 py-2 text-left")}
                >
                  <span className="w-full truncate text-[13px] leading-tight font-medium">{item.title}</span>
                  <span className={cx("w-full truncate text-[11.5px] leading-tight", selected ? "text-canvas/75" : "text-muted")}>
                    {item.artist} · {item.length}s
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Input
          id={inputId}
          {...register("songUrl")}
          type="url"
          inputMode="url"
          placeholder="Or paste a YouTube link (https://youtu.be/…)"
        />
        <SongDetails songUrl={songUrl ?? ""} />
        {song && <SongPartPicker key={song.id} song={song} start={songStart ?? 0} length={songLength ?? DEFAULT_SONG_LENGTH} onChange={setPart} />}
      </div>
    </Field>
  );
}
