import type { ThemeContent, ThemeDefinition } from "../types";
import { EXAMPLE_PLAN_PHOTOS } from "../shared/example";
import { ChristmasCatInvite } from "./christmas-cat-invite";

export const christmasCatContent: ThemeContent = {
  question: { label: "Question" },
  picture: { label: "Picture at the top", whenEmpty: "the christmas kitten in a Santa hat" },
  note: true,
  planPhotos: true,
  stops: false,
  song: true,
  example: {
    question: "hot cocoa & *christmas* lights tonight?",
    note: "no pressure — mittens encouraged",
    picture: null,
    planPhotos: EXAMPLE_PLAN_PHOTOS,
  },
};

export const christmasCat: ThemeDefinition = {
  id: "christmas-cat",
  name: "Christmas Cat",
  thumbnail: "/themes/christmas-cat.png",
  content: christmasCatContent,
  Invite: ChristmasCatInvite,
};
