import { describe, expect, test } from "bun:test";
import { BoothPhase, FilmLookId, FrameId, ShotSource } from "../enums";
import type { CapturedShot } from "../types";
import {
  BoothActionType,
  boothSessionReducer,
  canPrint,
  createInitialBoothSession,
  getCapturedCount,
  getNextEmptySlotIndex,
  getRequiredShotCount,
  getVisibleShots,
} from "./booth-session";

function makeShot(id: string, source: ShotSource = ShotSource.Camera): CapturedShot {
  return {
    id,
    dataUrl: `data:image/jpeg;base64,${id}`,
    width: 1200,
    height: 800,
    source,
  };
}

describe("boothSessionReducer lifecycle", () => {
  test("starts Idle on ThermalReceipt with 3 empty slots and printing disabled", () => {
    const state = createInitialBoothSession();
    expect(state.phase).toBe(BoothPhase.Idle);
    expect(state.frameId).toBe(FrameId.ThermalReceipt);
    expect(state.filmLookId).toBe(FilmLookId.ThermalReceipt);
    expect(getRequiredShotCount(state)).toBe(3);
    expect(getVisibleShots(state)).toEqual([null, null, null]);
    expect(getCapturedCount(state)).toBe(0);
    expect(getNextEmptySlotIndex(state)).toBe(0);
    expect(canPrint(state)).toBe(false);
  });

  test("walks Idle -> Countdown (3..2..1) -> Capturing across 3 shots, then Printing -> Printed", () => {
    let state = createInitialBoothSession();

    // Start 3-shot burst capture
    state = boothSessionReducer(state, { type: BoothActionType.StartCapture });
    expect(state.phase).toBe(BoothPhase.Countdown);
    expect(state.activeSlotIndex).toBe(0);
    expect(state.countdownSeconds).toBe(3);

    // Tick 3 -> 2 -> 1 -> Capturing
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    expect(state.countdownSeconds).toBe(2);
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    expect(state.countdownSeconds).toBe(1);
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    expect(state.phase).toBe(BoothPhase.Capturing);
    expect(state.countdownSeconds).toBeNull();

    // Commit shot 0 -> auto-advances to Countdown for slot 1
    state = boothSessionReducer(state, { type: BoothActionType.CommitCapture, shot: makeShot("shot-0") });
    expect(state.phase).toBe(BoothPhase.Countdown);
    expect(state.activeSlotIndex).toBe(1);
    expect(state.countdownSeconds).toBe(3);
    expect(getCapturedCount(state)).toBe(1);
    expect(canPrint(state)).toBe(false);

    // Complete slot 1
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.CommitCapture, shot: makeShot("shot-1") });
    expect(state.phase).toBe(BoothPhase.Countdown);
    expect(state.activeSlotIndex).toBe(2);

    // Complete slot 2 -> returns to Idle, ready to print
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.CommitCapture, shot: makeShot("shot-2") });

    expect(state.phase).toBe(BoothPhase.Idle);
    expect(state.activeSlotIndex).toBeNull();
    expect(getCapturedCount(state)).toBe(3);
    expect(getNextEmptySlotIndex(state)).toBeNull();
    expect(canPrint(state)).toBe(true);

    // Print strip
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    expect(state.phase).toBe(BoothPhase.Printing);
    expect(canPrint(state)).toBe(false);

    state = boothSessionReducer(state, {
      type: BoothActionType.FinishPrinting,
      dataUrl: "data:image/png;base64,STRIP1",
    });
    expect(state.phase).toBe(BoothPhase.Printed);
    expect(state.printedDataUrl).toBe("data:image/png;base64,STRIP1");
    expect(state.printCount).toBe(1);
    expect(canPrint(state)).toBe(true);
  });

  test("ignores StartPrinting until every required slot is filled", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadShot,
      slotIndex: 0,
      shot: makeShot("only-one", ShotSource.Upload),
    });

    const attempted = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    expect(attempted.phase).toBe(BoothPhase.Idle);
  });

  test("recovers cleanly to Idle if printing fails", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("a", ShotSource.Upload), makeShot("b", ShotSource.Upload), makeShot("c", ShotSource.Upload)],
    });
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    expect(state.phase).toBe(BoothPhase.Printing);

    state = boothSessionReducer(state, { type: BoothActionType.FailPrinting });
    expect(state.phase).toBe(BoothPhase.Idle);
    expect(canPrint(state)).toBe(true);
  });
});

describe("single-slot retake and countdown cancel safety", () => {
  test("retaking one slot replaces only that slot and does not clear others", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("s0"), makeShot("s1"), makeShot("s2")],
    });

    state = boothSessionReducer(state, { type: BoothActionType.RetakeSlot, slotIndex: 1, countdownFrom: 1 });
    expect(state.phase).toBe(BoothPhase.Countdown);
    expect(state.activeSlotIndex).toBe(1);
    // Original shot stays visible until new shot commits
    expect(state.shots[1]?.id).toBe("s1");

    state = boothSessionReducer(state, { type: BoothActionType.TickCountdown });
    expect(state.phase).toBe(BoothPhase.Capturing);

    state = boothSessionReducer(state, { type: BoothActionType.CommitCapture, shot: makeShot("s1-new") });
    expect(state.phase).toBe(BoothPhase.Idle);
    expect(state.activeSlotIndex).toBeNull();
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["s0", "s1-new", "s2"]);
  });

  test("cancelling a countdown preserves all previously captured photos and prior printed state", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("s0"), makeShot("s1"), makeShot("s2")],
    });
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    state = boothSessionReducer(state, {
      type: BoothActionType.FinishPrinting,
      dataUrl: "data:image/png;base64,PRINTED",
    });

    state = boothSessionReducer(state, { type: BoothActionType.RetakeSlot, slotIndex: 0 });
    expect(state.phase).toBe(BoothPhase.Countdown);

    state = boothSessionReducer(state, { type: BoothActionType.CancelCountdown });
    expect(state.phase).toBe(BoothPhase.Printed);
    expect(state.printedDataUrl).toBe("data:image/png;base64,PRINTED");
    expect(state.activeSlotIndex).toBeNull();
    expect(state.countdownSeconds).toBeNull();
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["s0", "s1", "s2"]);
  });
});

describe("gallery upload and frame switching", () => {
  test("gallery upload replaces a targeted slot and ignores out-of-bounds indices", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadShot,
      slotIndex: 2,
      shot: makeShot("u2", ShotSource.Upload),
    });
    expect(getVisibleShots(state).map((s) => s?.id ?? null)).toEqual([null, null, "u2"]);

    const unchanged = boothSessionReducer(state, {
      type: BoothActionType.UploadShot,
      slotIndex: 3, // ThermalReceipt has 3 slots (0..2)
      shot: makeShot("oob", ShotSource.Upload),
    });
    expect(unchanged).toBe(state);
  });

  test("batch upload fills empty slots first before overwriting from the start", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadShot,
      slotIndex: 1,
      shot: makeShot("keep-1", ShotSource.Upload),
    });

    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("fill-0", ShotSource.Upload), makeShot("fill-2", ShotSource.Upload)],
    });
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["fill-0", "keep-1", "fill-2"]);
  });

  test("switching between 3-shot and 4-shot frames preserves all 4 captured photos cleanly", () => {
    let state = createInitialBoothSession({ frameId: FrameId.TheaterTicket });
    expect(getRequiredShotCount(state)).toBe(4);

    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("p0"), makeShot("p1"), makeShot("p2"), makeShot("p3")],
    });
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    state = boothSessionReducer(state, {
      type: BoothActionType.FinishPrinting,
      dataUrl: "data:image/png;base64,FOUR",
    });

    // Switch 4-shot -> 3-shot: keeps shot 4 safely stored, stays Printed because 3/3 are filled
    state = boothSessionReducer(state, { type: BoothActionType.SelectFrame, frameId: FrameId.ThermalReceipt });
    expect(getRequiredShotCount(state)).toBe(3);
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["p0", "p1", "p2"]);
    expect(state.phase).toBe(BoothPhase.Printed);

    // Switch back 3-shot -> 4-shot (ClassicGrid): shot 4 is still intact!
    state = boothSessionReducer(state, { type: BoothActionType.SelectFrame, frameId: FrameId.ClassicGrid });
    expect(getRequiredShotCount(state)).toBe(4);
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["p0", "p1", "p2", "p3"]);
    expect(canPrint(state)).toBe(true);
  });

  test("switching from a printed 3-shot strip to a 4-shot frame with an empty 4th slot moves back to Idle", () => {
    let state = createInitialBoothSession({ frameId: FrameId.ThermalReceipt });
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("p0"), makeShot("p1"), makeShot("p2")],
    });
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    state = boothSessionReducer(state, {
      type: BoothActionType.FinishPrinting,
      dataUrl: "data:image/png;base64,THREE",
    });
    expect(state.phase).toBe(BoothPhase.Printed);

    state = boothSessionReducer(state, { type: BoothActionType.SelectFrame, frameId: FrameId.TheaterTicket });
    expect(state.phase).toBe(BoothPhase.Idle);
    expect(state.printedDataUrl).toBeNull();
    expect(getCapturedCount(state)).toBe(3);
    expect(getNextEmptySlotIndex(state)).toBe(3);
    expect(canPrint(state)).toBe(false);
  });
});

describe("boothSessionReducer timer configuration and slot reordering", () => {
  test("SetCountdownDuration persists chosen timer for subsequent captures and retakes", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, { type: BoothActionType.SetCountdownDuration, seconds: 5 });
    expect(state.countdownDuration).toBe(5);

    state = boothSessionReducer(state, { type: BoothActionType.StartCapture });
    expect(state.phase).toBe(BoothPhase.Countdown);
    expect(state.countdownSeconds).toBe(5);

    state = boothSessionReducer(state, { type: BoothActionType.CancelCountdown });
    state = boothSessionReducer(state, { type: BoothActionType.RetakeSlot, slotIndex: 1 });
    expect(state.countdownSeconds).toBe(5);
  });

  test("SwapSlots reorders poses and keeps Printed phase so the strip can refresh live", () => {
    let state = createInitialBoothSession();
    state = boothSessionReducer(state, {
      type: BoothActionType.UploadBatch,
      shots: [makeShot("a", ShotSource.Upload), makeShot("b", ShotSource.Upload), makeShot("c", ShotSource.Upload)],
    });
    state = boothSessionReducer(state, { type: BoothActionType.StartPrinting });
    state = boothSessionReducer(state, {
      type: BoothActionType.FinishPrinting,
      dataUrl: "data:image/png;base64,STRIP",
    });

    state = boothSessionReducer(state, { type: BoothActionType.SwapSlots, fromIndex: 0, toIndex: 2 });
    expect(state.phase).toBe(BoothPhase.Printed);
    expect(getVisibleShots(state).map((s) => s?.id)).toEqual(["c", "b", "a"]);

    // Out-of-bounds or no-op swaps are safely ignored
    const unchanged = boothSessionReducer(state, { type: BoothActionType.SwapSlots, fromIndex: 0, toIndex: 9 });
    expect(unchanged).toBe(state);
  });
});
