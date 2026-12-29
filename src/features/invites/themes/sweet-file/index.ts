import type { ThemeContent, ThemeDefinition } from "../types";
import { SweetFileInvite } from "./sweet-file-invite";

export const sweetFileContent: ThemeContent = {
  question: { label: "Cover question" },
  picture: { label: "Cover Polaroid", whenEmpty: "hand-drawn buttercream cake" },
  note: true,
  planPhotos: false,
  stops: { label: "stop" },
  song: true,
  example: {
    question: "spend a slow *saturday* with me?",
    note: "Three little stops tucked into a folder for us.",
    picture: "/themes/sweet-file/cover-cake.png",
    planPhotos: [],
    planTitle: "Sweet File",
    // Bespoke hand-drawn patisserie & stationery illustrations — never promotes a real venue.
    stops: [
      {
        title: "Morning Pastries & Matcha",
        line: "warm croissants, cold iced matcha",
        time: "10:30 AM",
        description: "Starting slow with flaky croissants, chewy chocolate-chip cookies, and iced matcha by the window.",
        place: "a quiet corner bakery",
        photos: [
          { url: "/themes/sweet-file/pastry-box.png", alt: "Hand-drawn pastry box and iced matcha", caption: "first stop" },
        ],
      },
      {
        title: "Warm Madeleines & Cake",
        line: "straight off the parchment tray",
        time: "1:30 PM",
        description: "Sharing warm golden madeleines and a slice of buttercream cake with nowhere else to rush off to.",
        place: "the little patisserie",
        photos: [
          { url: "/themes/sweet-file/madeleines-tray.png", alt: "Hand-drawn golden madeleines on a baking tray", caption: "fresh tray" },
          { url: "/themes/sweet-file/cover-cake.png", alt: "Hand-drawn buttercream cake on a stand", caption: "sweet slice" },
        ],
      },
      {
        title: "Postcards & Tea",
        line: "wax seals and slow afternoon notes",
        time: "4:00 PM",
        description: "Browsing paper stationery, writing a postcard for later, and ending the afternoon over hot tea.",
        place: "the stationery café",
        photos: [
          { url: "/themes/sweet-file/wax-stamp-letter.png", alt: "Hand-drawn folded letters and burgundy wax seals", caption: "keepsakes" },
        ],
      },
    ],
  },
};

export const sweetFile: ThemeDefinition = {
  id: "sweet-file",
  name: "Sweet File",
  thumbnail: "/themes/sweet-file.png",
  content: sweetFileContent,
  Invite: SweetFileInvite,
};
