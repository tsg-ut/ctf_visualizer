// チームカラーのヘルパー
export const TEAM_COLORS = [
  '#ff6b6b', // 0: Red
  '#4ecdc4', // 1: Teal
  '#a46bf5', // 2: Purple
  '#feca57', // 3: Yellow
  '#48dbfb', // 4: Cyan
  '#ff9ff3', // 5: Pink
  '#54a0ff', // 6: Blue
  '#5f27cd', // 7: Deep Purple
] as const;

export function getTeamColor(index: number): string {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export function getTeamInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// カテゴリごとのカラー
const CATEGORY_COLORS: Record<string, string> = {
  pwn: '#ff6b6b',
  rev: '#a46bf5',
  crypto: '#4ecdc4',
  web: '#feca57',
  misc: '#48dbfb',
  forensics: '#ff9ff3',
  hardware: '#54a0ff',
  osint: '#5f27cd',
};

export function getCategoryColor(category: string): string {
  const lower = category.toLowerCase();
  return CATEGORY_COLORS[lower] ?? TEAM_COLORS[Math.abs(hashString(lower)) % TEAM_COLORS.length];
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}
