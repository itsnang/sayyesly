import type { EnumValue } from "@/lib/enums";
import { BoothPhase, FilmLookId, FrameId } from "../enums";
import type { CapturedShot, StripMeta } from "../types";
import { FRAME_CATALOG, MAX_STRIP_SLOTS } from "./strip-layout";

export const DEFAULT_COUNTDOWN_SECONDS = 3;

export const BoothActionType = {
  StartCapture: "start_capture",
  RetakeSlot: "retake_slot",
  SetCountdownDuration: "set_countdown_duration",
  TickCountdown: "tick_countdown",
  CancelCountdown: "cancel_countdown",
  CommitCapture: "commit_capture",
  UploadShot: "upload_shot",
  UploadBatch: "upload_batch",
  ClearSlot: "clear_slot",
  SwapSlots: "swap_slots",
  SelectFrame: "select_frame",
  SelectFilmLook: "select_film_look",
  UpdateMeta: "update_meta",
  StartPrinting: "start_printing",
  FinishPrinting: "finish_printing",
  FailPrinting: "fail_printing",
  ResetSession: "reset_session",
} as const;
export type BoothActionType = EnumValue<typeof BoothActionType>;

export type BoothSessionState = {
  readonly phase: BoothPhase;
  readonly frameId: FrameId;
  readonly filmLookId: FilmLookId;
  /** Fixed 4-slot buffer so switching 4-shot -> 3-shot -> 4-shot preserves every shot. */
  readonly shots: readonly (CapturedShot | null)[];
  readonly activeSlotIndex: number | null;
  readonly captureQueue: readonly number[];
  readonly countdownDuration: number;
  readonly countdownSeconds: number | null;
  readonly meta: Partial<StripMeta>;
  readonly printedDataUrl: string | null;
  readonly printCount: number;
};

export type BoothSessionAction =
  | { readonly type: typeof BoothActionType.StartCapture; readonly countdownFrom?: number }
  | { readonly type: typeof BoothActionType.RetakeSlot; readonly slotIndex: number; readonly countdownFrom?: number }
  | { readonly type: typeof BoothActionType.SetCountdownDuration; readonly seconds: number }
  | { readonly type: typeof BoothActionType.TickCountdown }
  | { readonly type: typeof BoothActionType.CancelCountdown }
  | { readonly type: typeof BoothActionType.CommitCapture; readonly shot: CapturedShot }
  | { readonly type: typeof BoothActionType.UploadShot; readonly slotIndex: number; readonly shot: CapturedShot }
  | { readonly type: typeof BoothActionType.UploadBatch; readonly shots: readonly CapturedShot[] }
  | { readonly type: typeof BoothActionType.ClearSlot; readonly slotIndex: number }
  | { readonly type: typeof BoothActionType.SwapSlots; readonly fromIndex: number; readonly toIndex: number }
  | { readonly type: typeof BoothActionType.SelectFrame; readonly frameId: FrameId }
  | { readonly type: typeof BoothActionType.SelectFilmLook; readonly filmLookId: FilmLookId }
  | { readonly type: typeof BoothActionType.UpdateMeta; readonly patch: Partial<StripMeta> }
  | { readonly type: typeof BoothActionType.StartPrinting }
  | { readonly type: typeof BoothActionType.FinishPrinting; readonly dataUrl: string }
  | { readonly type: typeof BoothActionType.FailPrinting }
  | { readonly type: typeof BoothActionType.ResetSession };

export type InitialBoothSessionOptions = {
  readonly frameId?: FrameId;
  readonly filmLookId?: FilmLookId;
  readonly meta?: Partial<StripMeta>;
};

function emptySlots(): (CapturedShot | null)[] {
  return Array.from({ length: MAX_STRIP_SLOTS }, () => null);
}

function normalizeCountdown(seconds: number | undefined): number {
  if (seconds === undefined || !Number.isFinite(seconds)) return DEFAULT_COUNTDOWN_SECONDS;
  return Math.max(1, Math.min(10, Math.round(seconds)));
}

export function createInitialBoothSession(options?: InitialBoothSessionOptions): BoothSessionState {
  const frameId = options?.frameId ?? FrameId.ThermalReceipt;
  const filmLookId = options?.filmLookId ?? FRAME_CATALOG[frameId].defaultLook;

  return {
    phase: BoothPhase.Idle,
    frameId,
    filmLookId,
    shots: emptySlots(),
    activeSlotIndex: null,
    captureQueue: [],
    countdownDuration: DEFAULT_COUNTDOWN_SECONDS,
    countdownSeconds: null,
    meta: options?.meta ? { ...options.meta } : {},
    printedDataUrl: null,
    printCount: 0,
  };
}

export function getRequiredShotCount(state: Pick<BoothSessionState, "frameId">): 3 | 4 {
  return FRAME_CATALOG[state.frameId].shotCount;
}

export function getVisibleShots(state: Pick<BoothSessionState, "frameId" | "shots">): readonly (CapturedShot | null)[] {
  return state.shots.slice(0, getRequiredShotCount(state));
}

export function getCapturedCount(state: Pick<BoothSessionState, "frameId" | "shots">): number {
  return getVisibleShots(state).filter((shot) => shot !== null).length;
}

export function getNextEmptySlotIndex(state: Pick<BoothSessionState, "frameId" | "shots">): number | null {
  const visible = getVisibleShots(state);
  const idx = visible.findIndex((shot) => shot === null);
  return idx === -1 ? null : idx;
}

export function isBoothBusy(state: Pick<BoothSessionState, "phase">): boolean {
  return (
    state.phase === BoothPhase.Countdown ||
    state.phase === BoothPhase.Capturing ||
    state.phase === BoothPhase.Printing
  );
}

export function canPrint(state: Pick<BoothSessionState, "phase" | "frameId" | "shots">): boolean {
  if (isBoothBusy(state)) return false;
  return getCapturedCount(state) === getRequiredShotCount(state);
}

export function boothSessionReducer(state: BoothSessionState, action: BoothSessionAction): BoothSessionState {
  switch (action.type) {
    case BoothActionType.StartCapture: {
      if (isBoothBusy(state)) return state;
      const required = getRequiredShotCount(state);
      const emptyIndices: number[] = [];
      for (let i = 0; i < required; i += 1) {
        if (state.shots[i] === null) emptyIndices.push(i);
      }
      const plan = emptyIndices.length > 0 ? emptyIndices : Array.from({ length: required }, (_, i) => i);
      const firstSlot = plan[0];
      if (firstSlot === undefined) return state;
      const duration = normalizeCountdown(action.countdownFrom ?? state.countdownDuration);

      return {
        ...state,
        phase: BoothPhase.Countdown,
        activeSlotIndex: firstSlot,
        captureQueue: plan.slice(1),
        countdownDuration: duration,
        countdownSeconds: duration,
      };
    }

    case BoothActionType.RetakeSlot: {
      if (isBoothBusy(state)) return state;
      const required = getRequiredShotCount(state);
      if (action.slotIndex < 0 || action.slotIndex >= required) return state;
      const duration = normalizeCountdown(action.countdownFrom ?? state.countdownDuration);

      return {
        ...state,
        phase: BoothPhase.Countdown,
        activeSlotIndex: action.slotIndex,
        captureQueue: [],
        countdownDuration: duration,
        countdownSeconds: duration,
      };
    }

    case BoothActionType.SetCountdownDuration: {
      if (isBoothBusy(state)) return state;
      const duration = normalizeCountdown(action.seconds);
      if (duration === state.countdownDuration) return state;
      return {
        ...state,
        countdownDuration: duration,
      };
    }

    case BoothActionType.TickCountdown: {
      if (state.phase !== BoothPhase.Countdown || state.countdownSeconds === null) return state;
      if (state.countdownSeconds > 1) {
        return {
          ...state,
          countdownSeconds: state.countdownSeconds - 1,
        };
      }
      return {
        ...state,
        phase: BoothPhase.Capturing,
        countdownSeconds: null,
      };
    }

    case BoothActionType.CancelCountdown: {
      if (state.phase !== BoothPhase.Countdown && state.phase !== BoothPhase.Capturing) return state;
      return {
        ...state,
        phase: state.printedDataUrl !== null ? BoothPhase.Printed : BoothPhase.Idle,
        activeSlotIndex: null,
        captureQueue: [],
        countdownSeconds: null,
      };
    }

    case BoothActionType.CommitCapture: {
      if (state.phase !== BoothPhase.Capturing || state.activeSlotIndex === null) return state;
      const nextShots = [...state.shots];
      nextShots[state.activeSlotIndex] = action.shot;

      const nextSlot = state.captureQueue[0];
      if (nextSlot !== undefined) {
        return {
          ...state,
          phase: BoothPhase.Countdown,
          shots: nextShots,
          activeSlotIndex: nextSlot,
          captureQueue: state.captureQueue.slice(1),
          countdownSeconds: state.countdownDuration,
          printedDataUrl: null,
        };
      }

      return {
        ...state,
        phase: BoothPhase.Idle,
        shots: nextShots,
        activeSlotIndex: null,
        captureQueue: [],
        countdownSeconds: null,
        printedDataUrl: null,
      };
    }

    case BoothActionType.UploadShot: {
      if (isBoothBusy(state)) return state;
      const required = getRequiredShotCount(state);
      if (action.slotIndex < 0 || action.slotIndex >= required) return state;
      const nextShots = [...state.shots];
      nextShots[action.slotIndex] = action.shot;

      return {
        ...state,
        phase: BoothPhase.Idle,
        shots: nextShots,
        printedDataUrl: null,
      };
    }

    case BoothActionType.UploadBatch: {
      if (isBoothBusy(state) || action.shots.length === 0) return state;
      const required = getRequiredShotCount(state);
      const nextShots = [...state.shots];
      let cursor = 0;

      // Fill empty slots first so existing shots are preserved when possible.
      for (let i = 0; i < required && cursor < action.shots.length; i += 1) {
        if (nextShots[i] === null) {
          const incoming = action.shots[cursor];
          if (incoming !== undefined) {
            nextShots[i] = incoming;
            cursor += 1;
          }
        }
      }

      // If more files remain, overwrite from slot 0 in order.
      for (let i = 0; i < required && cursor < action.shots.length; i += 1) {
        const incoming = action.shots[cursor];
        if (incoming !== undefined) {
          nextShots[i] = incoming;
          cursor += 1;
        }
      }

      return {
        ...state,
        phase: BoothPhase.Idle,
        shots: nextShots,
        printedDataUrl: null,
      };
    }

    case BoothActionType.ClearSlot: {
      if (isBoothBusy(state)) return state;
      const required = getRequiredShotCount(state);
      if (action.slotIndex < 0 || action.slotIndex >= required) return state;
      const nextShots = [...state.shots];
      nextShots[action.slotIndex] = null;

      return {
        ...state,
        phase: BoothPhase.Idle,
        shots: nextShots,
        printedDataUrl: null,
      };
    }

    case BoothActionType.SwapSlots: {
      if (isBoothBusy(state)) return state;
      const required = getRequiredShotCount(state);
      const { fromIndex, toIndex } = action;
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        fromIndex >= required ||
        toIndex < 0 ||
        toIndex >= required
      ) {
        return state;
      }
      const nextShots = [...state.shots];
      const temp = nextShots[fromIndex] ?? null;
      nextShots[fromIndex] = nextShots[toIndex] ?? null;
      nextShots[toIndex] = temp;

      return {
        ...state,
        shots: nextShots,
      };
    }

    case BoothActionType.SelectFrame: {
      if (isBoothBusy(state) || action.frameId === state.frameId) return state;
      const nextRequired = FRAME_CATALOG[action.frameId].shotCount;
      const hasAllRequired = state.shots.slice(0, nextRequired).every((shot) => shot !== null);
      const stayPrinted = state.phase === BoothPhase.Printed && hasAllRequired;

      return {
        ...state,
        frameId: action.frameId,
        phase: stayPrinted ? BoothPhase.Printed : BoothPhase.Idle,
        printedDataUrl: stayPrinted ? state.printedDataUrl : null,
      };
    }

    case BoothActionType.SelectFilmLook: {
      if (isBoothBusy(state) || action.filmLookId === state.filmLookId) return state;
      return {
        ...state,
        filmLookId: action.filmLookId,
      };
    }

    case BoothActionType.UpdateMeta: {
      return {
        ...state,
        meta: { ...state.meta, ...action.patch },
      };
    }

    case BoothActionType.StartPrinting: {
      if (!canPrint(state)) return state;
      return {
        ...state,
        phase: BoothPhase.Printing,
      };
    }

    case BoothActionType.FinishPrinting: {
      if (state.phase !== BoothPhase.Printing && state.phase !== BoothPhase.Printed) return state;
      const fromPrinting = state.phase === BoothPhase.Printing;
      return {
        ...state,
        phase: BoothPhase.Printed,
        printedDataUrl: action.dataUrl,
        printCount: fromPrinting ? state.printCount + 1 : state.printCount,
      };
    }

    case BoothActionType.FailPrinting: {
      if (state.phase !== BoothPhase.Printing) return state;
      return {
        ...state,
        phase: BoothPhase.Idle,
      };
    }

    case BoothActionType.ResetSession: {
      if (isBoothBusy(state)) return state;
      return {
        ...state,
        phase: BoothPhase.Idle,
        shots: emptySlots(),
        activeSlotIndex: null,
        captureQueue: [],
        countdownSeconds: null,
        printedDataUrl: null,
      };
    }
  }
}
