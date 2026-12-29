"use client";

import { useEffect, useRef, useState } from "react";
import {
  BOOTH_HANDOFF_QUERY_PARAM,
  BOOTH_HANDOFF_QUERY_VALUE,
  consumePendingBoothStrip,
  dataUrlToImageFile,
  type PendingBoothStrip,
} from "@/lib/booth-handoff";
import type { EnumValue } from "@/lib/enums";
import { useImageUpload } from "./use-image-upload";

/** Lifecycle of attaching a pending photostrip handed off from `/booth`. */
export const BoothHandoffStatus = {
  Idle: "idle",
  Attaching: "attaching",
  Attached: "attached",
  UploadsDisabled: "uploads_disabled",
  Error: "error",
} as const;
export type BoothHandoffStatus = EnumValue<typeof BoothHandoffStatus>;

export type BoothHandoffState =
  | { status: typeof BoothHandoffStatus.Idle }
  | { status: typeof BoothHandoffStatus.Attaching }
  | { status: typeof BoothHandoffStatus.Attached }
  | { status: typeof BoothHandoffStatus.UploadsDisabled }
  | { status: typeof BoothHandoffStatus.Error; message: string };

type UseBoothHandoffOptions = {
  enabled: boolean;
  fromBooth?: boolean | undefined;
  uploadsEnabled: boolean;
  onAttached: (imageUrl: string) => void;
};

function stripBoothQueryParam(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get(BOOTH_HANDOFF_QUERY_PARAM) !== BOOTH_HANDOFF_QUERY_VALUE) return;
    url.searchParams.delete(BOOTH_HANDOFF_QUERY_PARAM);
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  } catch {
    // Restricted history environments can ignore URL cleanup safely.
  }
}

function hasBoothQueryParam(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get(BOOTH_HANDOFF_QUERY_PARAM) === BOOTH_HANDOFF_QUERY_VALUE;
  } catch {
    return false;
  }
}

/**
 * Consumes a pending photostrip saved by `/booth` when the Invite studio opens
 * with `?from=booth`, uploads it through the Creator's existing image upload
 * flow, and removes `?from=booth` from the address bar so refreshes never repeat it.
 */
export function useBoothHandoff({ enabled, fromBooth, uploadsEnabled, onAttached }: UseBoothHandoffOptions): BoothHandoffState {
  const { upload } = useImageUpload();
  const [state, setState] = useState<BoothHandoffState>({ status: BoothHandoffStatus.Idle });

  const uploadRef = useRef(upload);
  const onAttachedRef = useRef(onAttached);
  const trackerRef = useRef<{
    done: boolean;
    loading: Promise<PendingBoothStrip | null> | null;
  }>({ done: false, loading: null });

  useEffect(() => {
    uploadRef.current = upload;
  }, [upload]);

  useEffect(() => {
    onAttachedRef.current = onAttached;
  }, [onAttached]);

  useEffect(() => {
    if (!enabled || trackerRef.current.done) return;
    if (!fromBooth && !hasBoothQueryParam()) return;

    let active = true;

    async function run() {
      const tracker = trackerRef.current;
      tracker.loading ??= consumePendingBoothStrip();
      const strip = await tracker.loading;
      stripBoothQueryParam();

      if (!strip) {
        tracker.done = true;
        return;
      }

      if (!uploadsEnabled) {
        tracker.done = true;
        if (active) setState({ status: BoothHandoffStatus.UploadsDisabled });
        return;
      }

      const file = dataUrlToImageFile(strip.dataUrl);
      if (!file) {
        tracker.done = true;
        if (active) {
          setState({
            status: BoothHandoffStatus.Error,
            message: "That photostrip couldn't be read. Try printing it again in the booth.",
          });
        }
        return;
      }

      if (!active) return;
      setState({ status: BoothHandoffStatus.Attaching });

      const result = await uploadRef.current(file);
      if ("cancelled" in result) return;

      tracker.done = true;
      if (!active) return;

      if ("url" in result) {
        onAttachedRef.current(result.url);
        setState({ status: BoothHandoffStatus.Attached });
      } else {
        setState({ status: BoothHandoffStatus.Error, message: result.error });
      }
    }

    void run();

    return () => {
      active = false;
    };
  }, [enabled, fromBooth, uploadsEnabled]);

  return state;
}
