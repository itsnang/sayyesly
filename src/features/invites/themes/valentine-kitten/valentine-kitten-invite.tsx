"use client";

import { useRef, useState, type CSSProperties } from "react";
import { AnswerKind, type EnumValue } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
import { useFirstTap } from "../shared/use-first-tap";
import type { InviteThemeProps } from "../types";
import { AskScreen } from "./ask-screen";
import { DoneScreen, MaybeLaterScreen } from "./done-screen";
import { handFont, markerFont, printFont } from "./fonts";
import { FloatingHearts, useHeartConfetti, ValentineKeyframes } from "./ornaments";
import { COLORS, CSS_VARIABLES } from "./palette";
import { PlanScreen } from "./plan-screen";

const Stage = {
  Ask: "ask",
  Plan: "plan",
} as const;
type Stage = EnumValue<typeof Stage>;

const PAPER_BACKGROUND =
  `${GRAIN}, ` +
  `linear-gradient(${COLORS.grid} 1px, transparent 1px) 0 0 / 26px 26px, ` +
  `linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px) 0 0 / 26px 26px, ` +
  `radial-gradient(125% 85% at 15% 0%, rgba(255, 214, 226, 0.56) 0%, transparent 56%), ` +
  `radial-gradient(125% 85% at 88% 100%, rgba(248, 208, 219, 0.52) 0%, transparent 56%), ` +
  COLORS.paper;

/**
 * Valentine Kitten: the cutout kitten dressed with feathered Cupid wings,
 * red velvet heart-antennae headband & hovering Cupid arrow on rose-blush
 * graph-notebook paper, with a runaway "no" button that drops crimson
 * heart-paw prints, a Valentine postcard Plan with Polaroid photos &
 * heart-circled calendar, and background Song support.
 */
export function ValentineKittenInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const [stage, setStage] = useState<Stage>(Stage.Ask);
  const dodges = useRef(0);
  const { celebrate, layer } = useHeartConfetti();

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
        onYesStart={celebrate}
        onYes={() => {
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
      className={`valentine-kitten ${handFont.variable} ${markerFont.variable} ${printFont.variable}`}
      style={{
        ...(CSS_VARIABLES as CSSProperties),
        background: PAPER_BACKGROUND,
        minHeight: "100svh",
        width: "100%",
        flexShrink: 0,
        position: "relative",
        overflowX: "clip",
        color: COLORS.ink,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <FloatingHearts />
      {layer}
      {screen}
      {song && <BackgroundSong song={song} playing={tapped} />}
      <ValentineKeyframes />
    </div>
  );
}
