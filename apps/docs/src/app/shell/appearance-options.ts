// Theme choices for the docs, in picker order: Ivorie's own, then shadcn's Classic four.
// Labels, groups, tags and notes come from tools/registry/themes.ts through generated/looks.ts.
import { THEME_INFO, type ThemeInfo } from '../../generated/looks';

export const THEME_LIST: ({ name: string } & ThemeInfo)[] = Object.entries(THEME_INFO).map(([name, info]) => ({ name, ...info }));
/** The fonts a theme is made for. The playground picks them when you switch to that theme. */
export const THEME_FONTS: Record<string, { font: string; fontHeading: string; fontMono: string }> = {
  mono: { font: 'geist', fontHeading: 'geist-mono', fontMono: 'geist-mono' },
};
/** The site's theme (<body> in index.html): demo frames show it, and its CSS is in the main bundle. Also the CLI default. */
export const DEFAULT_THEME = 'nacre';
