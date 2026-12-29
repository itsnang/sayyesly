export const COLORS = {
  // Cover: matte charcoal backdrop + butter-yellow manila folder + sage tape
  charcoal: "#202022",
  charcoalSoft: "#2C2C30",
  butter: "#E7D98B",
  butterDeep: "#D8C773",
  sageTape: "#9AA86E",

  // Stop folders: warm cream paper desk + dusty slate-blue tabbed folders + crisp white card stack
  creamDesk: "#EAE2B7",
  slateBlue: "#7292A8",
  slateBlueDeep: "#5D7D94",
  cardWhite: "#F7F7F5",
  cardSheetBack: "#ECEBE6",
  cardEdge: "rgba(31, 29, 27, 0.12)",

  // Calendar spread: warm linen-cream sheet + crimson brush ink + charcoal pen ovals
  linen: "#EAE3D2",
  linenDeep: "#DFD5BF",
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
