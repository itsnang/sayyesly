/**
 * Christmas Cat palette: cozy snow-cream graph paper, deep evergreen ink,
 * holly-crimson accent, and warm winter gold. Shared by the live Theme and
 * its 1200×630 link-preview card.
 */
export const COLORS = {
  paper: "#fbf6ee",
  paper2: "#f3eadb",
  frost: "#edf4f7",
  blush: "#f9eae6",
  card: "#fffdf9",
  ink: "#22382c",
  inkSoft: "#587061",
  inkFaint: "#9eb0a4",
  line: "#2d533e",
  accent: "#c83733",
  accentDeep: "#9b221e",
  accent2: "#2d6a4f",
  gold: "#d99f32",
  grid: "rgba(34, 82, 58, 0.065)",
} as const;

export const CSS_VARIABLES: Record<string, string> = {
  "--xcat-paper": COLORS.paper,
  "--xcat-paper-2": COLORS.paper2,
  "--xcat-ink": COLORS.ink,
  "--xcat-ink-soft": COLORS.inkSoft,
  "--xcat-ink-faint": COLORS.inkFaint,
  "--xcat-line": COLORS.line,
  "--xcat-accent": COLORS.accent,
  "--xcat-accent-2": COLORS.accent2,
};
