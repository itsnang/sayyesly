import { TimeOfDay, type EnumValue } from "@/lib/enums";
import { Locale } from "@/lib/i18n/locale";
import type { InviteFormValues, StopFormValues } from "../schemas";

export const OccasionPresetId = {
  Valentine: "valentine",
  ValentineKitten: "valentine-kitten",
  ValentineChapters: "valentine-chapters",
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

export type OccasionPresetLocalizedCopy = Pick<
  OccasionPreset,
  "label" | "question" | "message" | "planPlace" | "planActivity" | "planDressCode" | "planNotes" | "planTitle" | "planStops"
>;

export const OCCASION_PRESETS_KM: Readonly<Record<OccasionPresetId, OccasionPresetLocalizedCopy>> = {
  [OccasionPresetId.Valentine]: {
    label: "វ៉ាឡិនថាញ 💌",
    question: "ធ្វើជាគូស្នេហ៍ *វ៉ាឡិនថាញ* របស់បងបានទេ?",
    message: "បានកក់តុ និងរើសចម្រៀងទុករួចហើយ — នៅចាំតែម៉ោងដែលអូនទំនេរប៉ុណ្ណោះ",
    planPlace: "ភោជនីយដ្ឋានអាហារពេលល្ងាចដ៏រ៉ូមែនទិក",
    planActivity: "ញ៉ាំអាហារពេលល្ងាច បង្អែម និងដើរលេងយឺតៗជាមួយគ្នា",
    planDressCode: "ឈុតណាដែលអ្នកពាក់ហើយមានអារម្មណ៍ស្អាតបំផុត",
    planNotes: "ផ្កា និងអ្វីៗទាំងអស់គឺប៉ាវទាំងអស់",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.ValentineKitten]: {
    label: "កូនឆ្មាវ៉ាឡិនថាញ 💘",
    question: "ធ្វើជា *វ៉ាឡិនថាញ* របស់ខ្ញុំបានទេ?",
    message: "ខ្ញុំ និងកូនឆ្មាបានរើសនំ និងចម្រៀងទុករួចអស់ហើយ",
    planPlace: "ហាងអាហារពេលល្ងាចសំណព្វចិត្តរបស់យើង",
    planActivity: "អាហារពេលល្ងាច បង្អែម និងដើរលេងមើលថ្ងៃលិច",
    planDressCode: "គួរឱ្យស្រឡាញ់ និងងាយស្រួលពាក់",
    planNotes: "ផ្កា បង្អែម និងគ្រប់យ៉ាងខ្ញុំជាអ្នកចេញទាំងអស់",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.ValentineChapters]: {
    label: "ថ្ងៃវ៉ាឡិនថាញ ៣ ជំពូក",
    question: "ចំណាយថ្ងៃ *វ៉ាឡិនថាញ* ជាមួយគ្នាបានទេ?",
    message: "មាន ៣ ជំពូកតូចៗ ចាប់ពីរសៀលរហូតដល់យប់",
    planPlace: "ហាងកាហ្វេសំណព្វចិត្តរបស់យើង",
    planActivity: "ផឹកកាហ្វេ ដើរលេងមើលថ្ងៃលិច និងអាហារពេលល្ងាច",
    planDressCode: "ស្អាត និងស្រួលខ្លួន",
    planNotes: "មិនបាច់ប្រញាប់ទេ — គ្រប់ទីតាំងបានរៀបចំទុកជូនរួចរាល់",
    planTitle: "ថ្ងៃវ៉ាឡិនថាញរបស់យើង",
    planStops: [
      {
        title: "ចាប់ផ្ដើមផ្អែមល្ហែម",
        line: "កាហ្វេ និងនំផ្អែម",
        time: "3:00pm",
        description: "ភេសជ្ជៈក្ដៅៗ នំផ្អែម និងជជែកគ្នាលេងដោយមិនបាច់មើលម៉ោង។",
        place: "ហាងកាហ្វេជ្រុងស្ងប់ស្ងាត់",
        mapUrl: "",
        photos: [],
      },
      {
        title: "ម៉ោងថ្ងៃលិច",
        line: "ផ្កា និងដើរលេងយឺតៗ",
        time: "5:30pm",
        description: "រើសបាច់ផ្កា និងដើរលេងពេលមេឃប្រែពណ៌ផ្កាឈូក។",
        place: "ផ្លូវដើរមាត់ទន្លេ",
        mapUrl: "",
        photos: [],
      },
      {
        title: "អាហារពេលល្ងាច",
        line: "តុសម្រាប់ពីរនាក់",
        time: "7:30pm",
        description: "ម្ហូបឆ្ងាញ់ បង្អែមញ៉ាំរួមគ្នា និងបើកចម្រៀងរបស់យើងតាមផ្លូវត្រឡប់ទៅវិញ។",
        place: "ភោជនីយដ្ឋានកក់ក្ដៅមួយកន្លែង",
        mapUrl: "",
        photos: [],
      },
    ],
  },
  [OccasionPresetId.Christmas]: {
    label: "ណូអែល 🎄",
    question: "ផឹកកាកាវក្ដៅ និងដើរមើលភ្លើង *ណូអែល* យប់នេះទេ?",
    message: "គ្មានសម្ពាធទេ — ពាក់អាវរងាស្អាតៗមកបានហើយ",
    planPlace: "សួនភ្លើងមាត់ទន្លេ",
    planActivity: "ផឹកកាកាវក្ដៅ ហើយដើរលេងក្រោមភ្លើងណូអែល",
    planDressCode: "អាវរងាកក់ក្ដៅ",
    planNotes: "កាកាវខ្ញុំប៉ាវ",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.Coffee]: {
    label: "កាហ្វេ / ម៉ាត់ឆា",
    question: "ទៅផឹក *កាហ្វេ* ឬ *ម៉ាត់ឆា* ជាមួយគ្នាទេ?",
    message: "ជួបគ្នាលេងមួយភ្លែត — រើសភេសជ្ជៈតាមចិត្ត",
    planPlace: "ហាងកាហ្វេតូចសំណព្វចិត្តរបស់យើង",
    planActivity: "ម៉ាត់ឆាទឹកកក នំ និងជជែកគ្នាលេង",
    planDressCode: "សាមញ្ញ ស្រួលខ្លួន",
    planNotes: "កែវទីមួយខ្ញុំប៉ាវ",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.Dinner]: {
    label: "អាហារពេលល្ងាច",
    question: "ញ៉ាំ *អាហារពេលល្ងាច* ជាមួយគ្នាបានទេ?",
    message: "បានរើសហាងមួយដែលគិតថាអ្នកប្រាកដជាចូលចិត្ត",
    planPlace: "ភោជនីយដ្ឋានកក់ក្ដៅក្នុងក្រុង",
    planActivity: "អាហារពេលល្ងាច បង្អែម និងដើរលេងបន្តិច",
    planDressCode: "ឈុតណាដែលអ្នកពេញចិត្ត",
    planNotes: "រឿងកក់តុទុកឱ្យខ្ញុំចាត់ការ",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.WeekendChapters]: {
    label: "ចុងសប្ដាហ៍ ៣ ជំពូក",
    question: "ដើរលេង *ចុងសប្ដាហ៍* ពេញមួយថ្ងៃជាមួយគ្នាទេ?",
    message: "មាន ៣ ជំពូកសប្បាយៗ មិនប្រញាប់ប្រញាល់",
    planPlace: "ហាងអាហារថ្ងៃត្រង់សំណព្វចិត្ត",
    planActivity: "អាហារថ្ងៃត្រង់ ដើរមើលហាង និងកាហ្វេពេលថ្ងៃលិច",
    planDressCode: "ស្បែកជើងស្រួលដើរ",
    planNotes: "មិនប្រញាប់ទេ — ដើរតាមសម្រួល",
    planTitle: "ដំណើរកម្សាន្តចុងសប្ដាហ៍",
    planStops: [
      {
        title: "អាហារថ្ងៃត្រង់",
        line: "ញ៉ាំឆ្ងាញ់ជាមុន",
        time: "12:00",
        description: "ចាប់ផ្ដើមថ្ងៃថ្មីដោយម្ហូបក្ដៅៗ និងញ៉ាំរួមគ្នា។",
        place: "ហាងអាហារថ្ងៃត្រង់កក់ក្ដៅ",
        mapUrl: "",
        photos: [],
      },
      {
        title: "ដើរលេងមើលហាង",
        line: "ហាងតូចៗ និងវត្ថុគួរឱ្យស្រឡាញ់",
        time: "2:30pm",
        description: "ដើរមើលហាងសៀវភៅ ហាងសម្លៀកបំពាក់ ឬអ្វីដែលយើងចាប់អារម្មណ៍។",
        place: "វិថីដើរលេងក្នុងក្រុង",
        mapUrl: "",
        photos: [],
      },
      {
        title: "ម៉ោងថ្ងៃលិច",
        line: "កាហ្វេ និងមើលមេឃល្ងាច",
        time: "5:30pm",
        description: "ភេសជ្ជៈត្រជាក់ៗ និងអង្គុយមើលមេឃប្រែពណ៌ផ្កាឈូក។",
        place: "ហាងកាហ្វេលើដំបូល ឬមាត់ទន្លេ",
        mapUrl: "",
        photos: [],
      },
    ],
  },
  [OccasionPresetId.ForgiveMe]: {
    label: "សុំទោស 🥺",
    question: "ឱ្យឱកាសខ្ញុំ *លួងចិត្ត* វិញបានទេ?",
    message: "ខ្ញុំដឹងថាខ្ញុំខុស — ឱ្យខ្ញុំប៉ាវអាហារឆ្ងាញ់លួងវិញណា",
    planPlace: "ហាងសំណព្វចិត្តរបស់អ្នក",
    planActivity: "ម្ហូបដែលអ្នកចូលចិត្ត និងការយកចិត្តទុកដាក់ពេញលេញពីខ្ញុំ",
    planDressCode: "សាមញ្ញ ស្រួលខ្លួន",
    planNotes: "ខ្ញុំប៉ាវទាំងអស់ដោយក្ដីរីករាយ",
    planTitle: "",
    planStops: [],
  },
  [OccasionPresetId.MovieNight]: {
    label: "មើលកុន",
    question: "ទៅ *មើលកុន* ជាមួយគ្នាយប់នេះទេ?",
    message: "អ្នករើសរឿង ខ្ញុំជាអ្នកទិញពោតលីង និងភេសជ្ជៈ",
    planPlace: "រោងភាពយន្ត ឬមើលជុំគ្នានៅផ្ទះ",
    planActivity: "ពោតលីង មើលកុន និងជជែកគ្នាពីរឿងក្រោយចប់",
    planDressCode: "អាវយឺតធូរៗ ស្រួលខ្លួន",
    planNotes: "នំ និងភេសជ្ជៈខ្ញុំប៉ាវ",
    planTitle: "",
    planStops: [],
  },
};

/** Returns a preset with copy localized for `locale` (defaulting to English). */
export function getOccasionPreset(preset: OccasionPreset, locale: Locale = Locale.En): OccasionPreset {
  if (locale !== Locale.Km) return preset;
  const km = OCCASION_PRESETS_KM[preset.id];
  return {
    ...preset,
    ...km,
    planStops: km.planStops.map((stop) => ({ ...stop, photos: [...stop.photos] })),
  };
}

/** Returns all Occasion Presets localized for `locale` (defaulting to English). */
export function getOccasionPresets(locale: Locale = Locale.En): readonly OccasionPreset[] {
  if (locale !== Locale.Km) return OCCASION_PRESETS;
  return OCCASION_PRESETS.map((preset) => getOccasionPreset(preset, Locale.Km));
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
 * is offered in the Creator's picker. Pass `locale` to prefill Khmer copy.
 */
export function occasionPresetPatch(
  preset: OccasionPreset,
  availableThemeIds: readonly string[],
  locale: Locale = Locale.En,
): OccasionPresetPatch {
  const localized = getOccasionPreset(preset, locale);
  const patch: OccasionPresetPatch = {
    question: localized.question,
    message: localized.message,
    timeOfDay: localized.timeOfDay,
    planPlace: localized.planPlace,
    planActivity: localized.planActivity,
    planDressCode: localized.planDressCode,
    planNotes: localized.planNotes,
    planTitle: localized.planTitle,
    planStops: localized.planStops.map((stop) => ({ ...stop, photos: [...stop.photos] })),
  };
  if (localized.themeId && availableThemeIds.includes(localized.themeId)) {
    patch.themeId = localized.themeId;
  }
  return patch;
}
