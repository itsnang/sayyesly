export const COLORS = {
  // Ref #1: Soft blush tabletop & dusty-rose suede velvet envelope
  blushTable: "#f6e9e4",
  blushBg: "#f6e9e4",
  velvetLight: "#eda1ab",
  velvetHighlight: "#eda1ab",
  velvet: "#e38894",
  velvetMid: "#d67280",
  velvetDeep: "#c25c6a",
  waxBright: "#ba1f2b",
  wax: "#8d111a",
  waxDark: "#54070d",

  // Ref #2: Deep oxblood desk + tan kraft backing + crisp binder sheet
  deskOxblood: "#36080d",
  kraftLight: "#dcc6a7",
  kraft: "#c9ae89",
  sheetWhite: "#f4f1ec",
  paper: "#f4f1ec",

  // Ref #3 & #5: Deep oxblood & vivid crimson editorial spreads
  oxblood: "#5e151d",
  oxbloodDark: "#430d13",
  burgundy: "#5e151d",
  burgundyDeep: "#430d13",
  burgundyBright: "#a30d17",
  crimson: "#a30d17",
  crimsonDeep: "#7e0811",

  cream: "#f8f4ec",
  creamSoft: "#f3eadb",
  goldCream: "#f6deb4",
  ink: "#261618",
  inkSoft: "#63494c",
  inkMuted: "#9e878a",
  border: "#e3dad2",
} as const;

export const CSS_VARIABLES: Record<string, string> = {
  // lornsamnang.com `--wf-hand` (Caveat): expressive handwritten display & script accents
  "--ln-hand": "var(--ln-font-hand), var(--ln-font-marker), var(--font-khmer), cursive",
  // lornsamnang.com `--wf-marker` (Architects Daughter): handmade marker headings, eyebrows & marginalia
  "--ln-marker": "var(--ln-font-marker), var(--font-khmer), cursive",
  // Handwritten script alias (Caveat) for captions, notes & romantic highlights
  "--ln-pen": "var(--ln-font-hand), var(--ln-font-marker), var(--font-khmer), cursive",
  // lornsamnang.com body sans (Space Grotesk): geometric printed labels, calendar & metadata
  "--ln-print": "var(--ln-font-print), var(--font-khmer), ui-sans-serif, system-ui, sans-serif",
  // Vintage editorial serif accent (postal engraving on velvet envelope)
  "--ln-editorial": "var(--font-fraunces), Georgia, var(--font-khmer), serif",
};
