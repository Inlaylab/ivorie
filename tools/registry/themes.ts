// Themes: what users pick, and the only name for it. A theme is a theme-<name>.css file plus its own
// default colors, font, radius and dials; every default can be changed. The registry index lists the
// defaults as presets; `default` is nacre. The docs read the labels and notes from here too.
import { DEFAULT_PRESET, FILL_PRESET, type Preset } from '../../projects/cli/src/preset.ts';

// The default first. Neighbours differ in surface, light or dark, and hue.
export const THEME_ORDER = ['nacre', 'slate', 'frame', 'glass', 'bento', 'clay', 'mono', 'tint'] as const;
export type ThemeName = (typeof THEME_ORDER)[number];

const theme = (fields: Partial<Preset>): Preset => ({ ...FILL_PRESET, ...fields });

export const THEMES: Record<ThemeName, Preset> = {
  nacre: DEFAULT_PRESET,
  slate: theme({ theme: 'slate', baseColor: 'mist', accent: 'teal', font: 'geist', radius: 'small' }),
  frame: theme({ theme: 'frame', baseColor: 'neutral', accent: 'orange', font: 'ibm-plex-sans', radius: 'small', density: 'compact' }),
  glass: theme({ theme: 'glass', accent: 'sky', font: 'inter', radius: 'large' }),
  bento: theme({ theme: 'bento', baseColor: 'neutral', accent: 'lime', font: 'outfit', radius: 'large' }),
  clay: theme({ theme: 'clay', baseColor: 'taupe', accent: 'rose', font: 'nunito-sans', radius: 'medium', menuAccent: 'bold' }),
  mono: theme({ theme: 'mono', baseColor: 'neutral', accent: 'amber', font: 'geist', fontHeading: 'geist-mono', fontMono: 'geist-mono', radius: 'none', motion: 'snappy' }),
  tint: theme({ theme: 'tint', baseColor: 'olive', accent: 'emerald', font: 'figtree', radius: 'default' }),
};

export interface ThemeInfo {
  label: string;
  /** One word under the name in a picker. */
  tag: string;
  /** One line: what the theme is. */
  note: string;
}

/** Every theme with a CSS file, in picker order. */
export const THEME_INFO: Record<string, ThemeInfo> = {
  nacre: { label: 'Nacre', tag: 'Inlay', note: 'Flat panes and ink buttons; the accent fills the chosen item.' },
  slate: { label: 'Slate', tag: 'Matte', note: 'Matte solid panes, lit edges, pressed-in fields.' },
  frame: { label: 'Frame', tag: 'Panels', note: 'Hairline panels and wells; a rail marks the chosen item.' },
  glass: { label: 'Glass', tag: 'Frosted', note: 'Frosted neutral glass, edges drawn with light.' },
  bento: { label: 'Bento', tag: 'Tiles', note: 'Tonal tiles, no outlines.' },
  clay: { label: 'Clay', tag: 'Warm', note: 'Warm tiles with a fine rim; the chosen item takes the accent.' },
  mono: { label: 'Mono', tag: 'Terminal', note: 'A terminal: square, flat and dense.' },
  tint: { label: 'Tint', tag: 'Washed', note: 'Every surface carries a wash of the accent.' },
};
