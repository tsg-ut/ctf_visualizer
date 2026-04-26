export const TEAM_COLORS = [
  "#ff6b6b", // Red
  "#4ecdc4", // Teal
  "#a46bf5", // Purple
  "#feca57", // Yellow
  "#48dbfb", // Cyan
  "#ff9ff3", // Pink
  "#54a0ff", // Blue
  "#5f27cd", // Indigo
  "#1dd1a1", // Green
  "#ff9f43", // Orange
];

export function getTeamColor(index: number): string {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export function getTeamInitials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

const CATEGORY_COLORS: Record<string, string> = {
  pwn: "#ff6b6b",
  rev: "#feca57",
  reversing: "#feca57",
  crypto: "#48dbfb",
  web: "#54a0ff",
  forensics: "#4ecdc4",
  misc: "#ff9ff3",
  programming: "#a46bf5",
  osint: "#ff9f43",
  hardware: "#ee5a24",
  blockchain: "#0be881",
  sandbox: "#576574",
  mobile: "#1dd1a1",
  "multiple choice": "#c8d6e5",
};

export function getCategoryColor(category: string): string {
  const key = category.toLowerCase();
  return CATEGORY_COLORS[key] ?? "#a46bf5";
}
