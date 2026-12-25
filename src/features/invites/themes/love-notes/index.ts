import { EXAMPLE_PICTURE, EXAMPLE_PLAN_PHOTOS } from "../shared/example";
import type { ThemeContent, ThemeDefinition } from "../types";
import { LoveNotesInvite } from "./love-notes-invite";

export const loveNotesContent: ThemeContent = {
  question: { label: "Valentine question" },
  picture: { label: "Photo-booth cover photo", whenEmpty: "vintage love-notes film strip" },
  note: true,
  planPhotos: true,
  stops: false,
  song: true,
  example: {
    question: "will you be my *valentine*?",
    note: "We were wandering through the city when we stumbled upon a photo booth. Nothing special was planned, yet somehow those are the days we remember most.",
    picture: EXAMPLE_PICTURE,
    planPhotos: EXAMPLE_PLAN_PHOTOS,
  },
};

export const loveNotes: ThemeDefinition = {
  id: "love-notes",
  name: "Love Notes",
  thumbnail: "/themes/love-notes.png",
  content: loveNotesContent,
  Invite: LoveNotesInvite,
};
