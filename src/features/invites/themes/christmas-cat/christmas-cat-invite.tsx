"use client";

import { useRef, useState, type CSSProperties } from "react";
import { AnswerKind, type EnumValue } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import type { InviteThemeProps } from "../types";
import { BackgroundSong } from "../shared/background-song";
import { useFirstTap } from "../shared/use-first-tap";
import { AskScreen } from "./ask-screen";
import { DoneScreen, MaybeLaterScreen } from "./done-screen";
import { COLORS, CSS_VARIABLES } from "./palette";
import { PlanScreen } from "./plan-screen";
import { Snowfall, StationeryKeyframes, useHolidayRain } from "./snowfall";

const Stage = {
  Ask: "ask",
  Plan: "plan",
} as const;
type Stage = EnumValue<typeof Stage>;

const PAPER_BACKGROUND =
  `linear-gradient(${COLORS.grid} 1px, transparent 1px) 0 0 / 26px 26px, ` +
  `linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px) 0 0 / 26px 26px, ` +
  `radial-gradient(130% 90% at 18% 0%, ${COLORS.frost} 0%, transparent 55%), ` +
  `radial-gradient(130% 90% at 88% 100%, ${COLORS.blush} 0%, transparent 55%), ` +
  COLORS.paper;

/**
 * Christmas Cat: the iconic cutout kitten dressed in a plush Santa hat on cozy
 * snowy holiday grid paper, with a runaway "no" button, Plan reveal + time
 * picker, and background Song support.
 */
export function ChristmasCatInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const [stage, setStage] = useState<Stage>(Stage.Ask);
  const dodges = useRef(0);
  const { celebrate, layer } = useHolidayRain();

  const song = invite.answer ? null : invite.song;
  const tapped = useFirstTap(!!song);

  let screen;
  if (answering.answer?.answer === AnswerKind.Yes) {
    screen = <DoneScreen answer={answering.answer} plan={invite.plan} timezone={invite.timezone} />;
  } else if (answering.answer?.answer === AnswerKind.MaybeLater) {
    screen = <MaybeLaterScreen />;
  } else if (stage === Stage.Ask) {
    screen = (
      <AskScreen
        question={invite.question}
        message={invite.message}
        imageUrl={invite.imageUrl}
        busy={answering.busy}
        error={answering.error}
        onDodge={(n) => {
          dodges.current = n;
        }}
        onYes={() => {
          celebrate();
          setStage(Stage.Plan);
          window.scrollTo(0, 0);
        }}
        onMaybeLater={async () => {
          if (await answering.sayMaybeLater(dodges.current)) window.scrollTo(0, 0);
        }}
      />
    );
  } else {
    screen = (
      <PlanScreen
        invite={invite}
        busy={answering.busy}
        error={answering.error}
        onConfirm={async (choice, note) => {
          if (await answering.sayYes(choice, note, dodges.current)) {
            celebrate();
            window.scrollTo(0, 0);
          }
        }}
      />
    );
  }

  return (
    <div
      className="christmas-cat"
      style={{
        ...(CSS_VARIABLES as CSSProperties),
        background: PAPER_BACKGROUND,
        minHeight: "100vh",
        width: "100%",
        flexShrink: 0,
        position: "relative",
        overflowX: "clip",
        color: COLORS.ink,
      }}
    >
      <Snowfall />
      {layer}
      {screen}
      {song && <BackgroundSong song={song} playing={tapped} />}
      <StationeryKeyframes />
    </div>
  );
}
