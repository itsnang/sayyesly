import { TimeOfDay, type EnumValue } from "@/lib/enums";
import type { InviteFormValues, StopFormValues } from "../schemas";

export const OccasionPresetId = {
  Valentine: "valentine",
  ValentineKitten: "valentine-kitten",
  ValentineChapters: "valentine-chapters",
  PatisserieDate: "patisserie-date",
  Christmas: "christmas",
  Coffee: "coffee",
  Dinner: "dinner",
  WeekendChapters: "weekend-chapters",
  ForgiveMe: "forgive-me",
  MovieNight: "movie-night",
} as const;
export type OccasionPresetId = EnumValue<typeof OccasionPresetId>;

export type OccasionPreset = {
  id: OccasionPresetId;
  label: string;
  /** Theme to switch to when offered in the Creator's picker. */
  themeId?: string;
  question: string;
  message: string;
  timeOfDay: TimeOfDay;
  planPlace: string;
  planActivity: string;
  planDressCode: string;
  planNotes: string;
  planTitle: string;
  planStops: StopFormValues[];
};

export const OCCASION_PRESETS: readonly OccasionPreset[] = [
  {
    id: OccasionPresetId.Valentine,
    label: "Be My Valentine 💌",
    themeId: "love-notes",
    question: "Will you be my *valentine*?",
    message: "I saved a table and a playlist — just say when",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "a candlelit dinner spot",
    planActivity: "dinner, dessert & a slow walk after",
    planDressCode: "something you feel amazing in",
    planNotes: "flowers & everything else are on me",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.ValentineKitten,
    label: "Cupid Kitten 💘",
    themeId: "valentine-kitten",
    question: "will you be my *valentine*?",
    message: "the kitten and I already picked the snacks and the song",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "our favourite cozy dinner spot",
    planActivity: "dinner, sweet treats & a sunset walk",
    planDressCode: "cute & cozy",
    planNotes: "flowers, dessert & everything else are on me",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.ValentineChapters,
    label: "Valentine's Chapters",
    themeId: "binder",
    question: "spend *valentine's* day with me?",
    message: "three little chapters from afternoon to night",
    timeOfDay: TimeOfDay.Afternoon,
    planPlace: "our favourite café",
    planActivity: "coffee, sunset stroll & candlelit dinner",
    planDressCode: "cute & comfy",
    planNotes: "no rush — every stop is planned for you",
    planTitle: "Our Valentine's Day",
    planStops: [
      {
        title: "Sweet Start",
        line: "coffee & pastries",
        time: "3:00pm",
        description: "Warm drinks, something sweet, and catching up without checking the clock.",
        place: "a quiet corner café",
        mapUrl: "",
        photos: [],
      },
      {
        title: "Golden Hour",
        line: "flowers & a slow walk",
        time: "5:30pm",
        description: "Picking out a bouquet and wandering while the sky turns pink.",
        place: "the riverside walk",
        mapUrl: "",
        photos: [],
      },
      {
        title: "Candlelit Dinner",
        line: "table for two",
        time: "7:30pm",
        description: "Good food, dessert to share, and our song on the way home.",
        place: "a cozy dinner spot",
        mapUrl: "",
        photos: [],
      },
    ],
  },
  {
    id: OccasionPresetId.PatisserieDate,
    label: "Patisserie / Café Date",
    themeId: "sweet-file",
    question: "spend a slow *patisserie* afternoon with me?",
    message: "three cozy bakery & café stops, zero rush",
    timeOfDay: TimeOfDay.Afternoon,
    planPlace: "a quiet corner patisserie",
    planActivity: "pastries, warm madeleines & iced matcha",
    planDressCode: "soft & comfy",
    planNotes: "pastries, tea & everything sweet are on me",
    planTitle: "Patisserie Date",
    planStops: [
      {
        title: "Pastries & Matcha",
        line: "warm croissants, cold iced matcha",
        time: "1:30 PM",
        description: "Starting slow with flaky croissants, chewy cookies, and iced matcha by the window.",
        place: "a sunlit corner bakery",
        mapUrl: "",
        photos: [
          {
            url: "/themes/sweet-file/pastry-box.png",
            alt: "Hand-drawn pastry box and iced matcha",
            caption: "first stop",
          },
        ],
      },
      {
        title: "Madeleines & Cake",
        line: "straight off the parchment tray",
        time: "3:00 PM",
        description: "Sharing warm golden madeleines and a slice of buttercream cake with nowhere to rush off to.",
        place: "the little patisserie",
        mapUrl: "",
        photos: [
          {
            url: "/themes/sweet-file/madeleines-tray.png",
            alt: "Hand-drawn golden madeleines on a baking tray",
            caption: "fresh tray",
          },
          {
            url: "/themes/sweet-file/cover-cake.png",
            alt: "Hand-drawn buttercream cake on a stand",
            caption: "sweet slice",
          },
        ],
      },
      {
        title: "Postcards & Tea",
        line: "wax seals and slow afternoon notes",
        time: "4:30 PM",
        description: "Browsing paper stationery, writing a note for later, and ending the afternoon over hot tea.",
        place: "the stationery café",
        mapUrl: "",
        photos: [
          {
            url: "/themes/sweet-file/wax-stamp-letter.png",
            alt: "Hand-drawn folded letters and burgundy wax seals",
            caption: "keepsakes",
          },
        ],
      },
    ],
  },
  {
    id: OccasionPresetId.Christmas,
    label: "Christmas 🎄",
    themeId: "christmas-cat",
    question: "hot cocoa & *christmas* lights tonight?",
    message: "no pressure — cozy sweaters & mittens encouraged",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "the lights by the river",
    planActivity: "hot cocoa, then a walk under the christmas lights",
    planDressCode: "cozy sweater",
    planNotes: "cocoa is on me",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.Coffee,
    label: "Coffee / Matcha",
    question: "*coffee* or *matcha* with me?",
    message: "just a quick catch-up — your pick of drinks",
    timeOfDay: TimeOfDay.Afternoon,
    planPlace: "our favourite little café",
    planActivity: "iced matcha, pastries & catching up",
    planDressCode: "comfy",
    planNotes: "first round is on me",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.Dinner,
    label: "Dinner Date",
    question: "will you have *dinner* with me?",
    message: "I already picked a spot I think you'll love",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "a cozy spot downtown",
    planActivity: "dinner, dessert & a slow walk after",
    planDressCode: "whatever feels good",
    planNotes: "I'll handle the table",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.WeekendChapters,
    label: "Weekend Chapters",
    themeId: "binder",
    question: "spend a whole *weekend* day with me?",
    message: "three little chapters, zero rush",
    timeOfDay: TimeOfDay.Lunch,
    planPlace: "our favourite lunch spot",
    planActivity: "lunch, browsing & sunset coffee",
    planDressCode: "comfy walking shoes",
    planNotes: "no rush — we go at your pace",
    planTitle: "The Weekend Chapters",
    planStops: [
      {
        title: "Lunch",
        line: "good food first",
        time: "12:00",
        description: "Start slow with something warm and shareable.",
        place: "a cozy lunch spot",
        mapUrl: "",
        photos: [],
      },
      {
        title: "Wander",
        line: "little shops & finds",
        time: "2:30pm",
        description: "Browsing bookstores, vintage racks, or whatever catches our eye.",
        place: "the neighbourhood strip",
        mapUrl: "",
        photos: [],
      },
      {
        title: "Golden Hour",
        line: "coffee & sunset",
        time: "5:30pm",
        description: "Iced drinks and watching the sky turn pink.",
        place: "rooftop or riverside café",
        mapUrl: "",
        photos: [],
      },
    ],
  },
  {
    id: OccasionPresetId.ForgiveMe,
    label: "Forgive Me 🥺",
    question: "can I *make it up* to you?",
    message: "I messed up — let me treat you properly",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "your favourite spot",
    planActivity: "your favourite food & my full attention",
    planDressCode: "comfy",
    planNotes: "completely my treat",
    planTitle: "",
    planStops: [],
  },
  {
    id: OccasionPresetId.MovieNight,
    label: "Movie Night",
    question: "*movie* night with me?",
    message: "you pick the movie, I'll bring the snacks",
    timeOfDay: TimeOfDay.Evening,
    planPlace: "the cinema or a cozy couch",
    planActivity: "popcorn, a movie & talking about it after",
    planDressCode: "hoodie & comfy",
    planNotes: "snacks are on me",
    planTitle: "",
    planStops: [],
  },
];

export function getOccasionPreset(id: OccasionPresetId): OccasionPreset | undefined {
  return OCCASION_PRESETS.find((preset) => preset.id === id);
}

export type OccasionPresetPatch = Pick<
  InviteFormValues,
  "question" | "message" | "timeOfDay" | "planPlace" | "planActivity" | "planDressCode" | "planNotes" | "planTitle" | "planStops"
> & {
  themeId?: string;
};

/**
 * Returns the form fields to prefill for `preset`. Clones `planStops` so edits
 * never mutate the shared preset, and only includes `themeId` when that Theme
 * is offered in the Creator's picker.
 */
export function occasionPresetPatch(
  preset: OccasionPreset,
  availableThemeIds: readonly string[],
): OccasionPresetPatch {
  const patch: OccasionPresetPatch = {
    question: preset.question,
    message: preset.message,
    timeOfDay: preset.timeOfDay,
    planPlace: preset.planPlace,
    planActivity: preset.planActivity,
    planDressCode: preset.planDressCode,
    planNotes: preset.planNotes,
    planTitle: preset.planTitle,
    planStops: preset.planStops.map((stop) => ({
      ...stop,
      photos: stop.photos.map((photo) => ({ ...photo })),
    })),
  };
  if (preset.themeId && availableThemeIds.includes(preset.themeId)) {
    patch.themeId = preset.themeId;
  }
  return patch;
}
