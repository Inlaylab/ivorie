// A non-default preset and its share code. The CLI, docs and smoke tests check against it.
import type { Preset } from '../src/preset.ts';

export const PRESET_GOLDEN: { preset: Preset; code: string } = {
  preset: { theme: 'slate', baseColor: 'olive', font: 'inter', fontHeading: 'lora', fontMono: 'system', radius: 'large', iconLibrary: 'lucide', accent: 'base', chartColor: 'accent', menuAccent: 'subtle',
    density: 'default', contrast: 'default', motion: 'calm', panels: 'default', rim: 'default', shadow: 'default', blur: 'default', ambient: 'default' },
  code: 'ivp1_eyJiYXNlQ29sb3IiOiJvbGl2ZSIsImZvbnQiOiJpbnRlciIsImZvbnRIZWFkaW5nIjoibG9yYSIsInJhZGl1cyI6ImxhcmdlIiwic3R5bGUiOiJzbGF0ZSJ9',
};
