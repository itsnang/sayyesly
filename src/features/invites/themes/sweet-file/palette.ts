export const COLORS = {
  // Cover: matte charcoal backdrop + dusty blush-rose manila folder + butter-yellow tape
  charcoal: "#202022",
  charcoalSoft: "#2C2C30",
  butter: "#DFABB5",
  butterDeep: "#CE93A0",
  sageTape: "#E6E29F",

  // Stop folders: dusty rose paper desk + rich espresso-brown tabbed folders + crisp white card stack
  creamDesk: "#DCC0C7",
  slateBlue: "#5B4331",
  slateBlueDeep: "#4A3526",
  folderInk: "#F4EDE8",
  folderInkSoft: "rgba(244, 237, 232, 0.78)",
  cardWhite: "#F7F7F5",
  cardSheetBack: "#ECEBE6",
  cardEdge: "rgba(31, 29, 27, 0.12)",

  // Calendar spread: warm linen-parchment sheet + crimson brush ink + charcoal pen ovals
  linen: "#E8E4DA",
  linenDeep: "#DCD6C8",
  crimson: "#8C1B24",
  crimsonSoft: "rgba(140, 27, 36, 0.1)",

  // Shared ink & editorial hairline rules
  ink: "#1F1D1B",
  inkSoft: "#59534C",
  inkMuted: "#877F76",
  hairline: "rgba(31, 29, 27, 0.22)",
  hairlineCalendar: "rgba(140, 27, 36, 0.24)",
} as const;

export const CSS_VARIABLES: Record<string, string> = {
  "--sf-script": "var(--font-caveat), var(--font-khmer), cursive",
  "--sf-typewriter": "var(--font-courier-prime), var(--font-khmer), ui-monospace, SFMono-Regular, Menlo, monospace",
  "--sf-label": "var(--sf-font-label), var(--font-khmer), ui-sans-serif, system-ui, sans-serif",
};

export const FONT = {
  script: "var(--sf-script)",
  typewriter: "var(--sf-typewriter)",
  label: "var(--sf-label)",
} as const;
