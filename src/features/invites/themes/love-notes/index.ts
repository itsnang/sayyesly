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
    picture: "/themes/love-notes/date-cafe.png",
    planPhotos: [
      {
        url: "/themes/love-notes/date-bouquet.png",
        alt: "Hand-drawn crimson roses and blush ranunculus bouquet wrapped in kraft paper",
        caption: "for you",
      },
      {
        url: "/themes/love-notes/date-letters.png",
        alt: "Hand-drawn folded letters, burgundy wax seals, and blush silk ribbon",
        caption: "love mail",
      },
      {
        url: "/themes/love-notes/date-vinyl.png",
        alt: "Hand-drawn vintage vinyl turntable, warm mugs, cherries, and Polaroids",
        caption: "our song",
      },
    ],
  },
};

export const loveNotes: ThemeDefinition = {
  id: "love-notes",
  name: "Love Notes",
  thumbnail: "/themes/love-notes.png",
  content: loveNotesContent,
  Invite: LoveNotesInvite,
};
