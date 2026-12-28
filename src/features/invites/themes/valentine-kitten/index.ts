import type { ThemeContent, ThemeDefinition } from "../types";
import { EXAMPLE_PLAN_PHOTOS } from "../shared/example";
import { ValentineKittenInvite } from "./valentine-kitten-invite";

export const valentineKittenContent: ThemeContent = {
  question: { label: "Question" },
  picture: { label: "Picture at the top", whenEmpty: "the cupid kitten with wings & bouquet" },
  note: true,
  planPhotos: true,
  stops: false,
  song: true,
  example: {
    question: "will you be my *valentine*?",
    note: "cupid already aimed the arrow ♡",
    picture: null,
    planPhotos: EXAMPLE_PLAN_PHOTOS,
  },
};

export const valentineKitten: ThemeDefinition = {
  id: "valentine-kitten",
  name: "Valentine Kitten",
  thumbnail: "/themes/valentine-kitten.png",
  content: valentineKittenContent,
  Invite: ValentineKittenInvite,
};
