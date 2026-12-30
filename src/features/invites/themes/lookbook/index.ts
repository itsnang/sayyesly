import type { ThemeContent, ThemeDefinition } from "../types";
import { LookbookInvite } from "./lookbook-invite";

export const lookbookContent: ThemeContent = {
  question: { label: "Cover question" },
  picture: { label: "Cover Polaroid", whenEmpty: "hand-drawn buttercream cake" },
  note: true,
  planPhotos: false,
  stops: { label: "stop" },
  song: true,
  example: {
    question: "spend a slow *saturday* with me?",
    note: "Three stops I put together for us.",
    picture: "/themes/lookbook/cover-cake.png",
    planPhotos: [],
    planTitle: "Lookbook",
    // Hand-drawn patisserie & stationery illustrations; never promotes a real venue.
    stops: [
      {
        title: "Morning Pastries & Matcha",
        line: "warm croissants, cold iced matcha",
        time: "10:30 AM",
        description: "Starting slow with flaky croissants, chewy chocolate-chip cookies, and iced matcha by the window.",
        place: "a quiet corner bakery",
        photos: [
          { url: "/themes/lookbook/pastry-box.png", alt: "Hand-drawn pastry box and iced matcha", caption: "first stop" },
        ],
      },
      {
        title: "Warm Madeleines & Cake",
        line: "warm out of the oven",
        time: "1:30 PM",
        description: "Warm madeleines, a slice of cake, and nowhere else to be.",
        place: "a neighborhood patisserie",
        photos: [
          { url: "/themes/lookbook/madeleines-tray.png", alt: "Hand-drawn golden madeleines on a baking tray", caption: "fresh batch" },
          { url: "/themes/lookbook/cover-cake.png", alt: "Hand-drawn buttercream cake on a stand", caption: "for dessert" },
        ],
      },
      {
        title: "Postcards & Tea",
        line: "postcards and hot tea",
        time: "4:00 PM",
        description: "Browsing the stationery shelves, writing a postcard, and winding down over hot tea.",
        place: "the stationery café",
        photos: [
          { url: "/themes/lookbook/wax-stamp-letter.png", alt: "Hand-drawn folded letters and burgundy wax seals", caption: "postcards" },
        ],
      },
    ],
  },
};

export const lookbook: ThemeDefinition = {
  id: "lookbook",
  name: "Lookbook",
  thumbnail: "/themes/lookbook.png",
  content: lookbookContent,
  Invite: LookbookInvite,
};
