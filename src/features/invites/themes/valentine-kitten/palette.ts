/**
 * Valentine Kitten palette: rose-blush graph-notebook paper, deep plum-berry
 * ink, velvet crimson accent, and soft rose blush. Shared by the live Theme
 * and its 1200×630 link-preview card.
 */
export const COLORS = {
  paper: "#fdf2f4",
  paper2: "#fae4e9",
  postcard: "#fffaf8",
  blush: "#fde6ec",
  blushDeep: "#f8d0db",
  card: "#ffffff",
  ink: "#3b1721",
  inkSoft: "#7b4353",
  inkFaint: "#b88a96",
  line: "#9a2741",
  accent: "#c92544",
  accentDeep: "#981630",
  accentSoft: "#fce2e7",
  rose: "#e86485",
  roseLight: "#f9b8c8",
  gold: "#d49a45",
  grid: "#f5d8df",
  border: "#f0cdd6",
} as const;

export const CSS_VARIABLES: Record<string, string> = {
  "--vk-paper": COLORS.paper,
  "--vk-paper-2": COLORS.paper2,
  "--vk-ink": COLORS.ink,
  "--vk-ink-soft": COLORS.inkSoft,
  "--vk-ink-faint": COLORS.inkFaint,
  "--vk-line": COLORS.line,
  "--vk-accent": COLORS.accent,
  "--vk-rose": COLORS.rose,
  "--vk-hand": "var(--vk-font-hand), var(--font-caveat), var(--font-khmer), cursive",
  "--vk-marker": "var(--vk-font-marker), var(--font-architects-daughter), var(--font-khmer), cursive",
  "--vk-print": "var(--vk-font-print), var(--font-khmer), ui-sans-serif, system-ui, sans-serif",
};
