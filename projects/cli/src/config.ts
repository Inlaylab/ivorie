// components.json: where components go and how they are named.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ICON_LIBRARIES, type IconLibrary } from './icons.ts';

export interface ComponentsJson {
  $schema: string;
  path: string;
  prefix: string;
  theme: string;
  tailwind: { css: string; baseColor: string };
  font: string;
  /** Left out when the heading font is the body font. */
  fontHeading?: string;
  /** Left out when the code font is the system mono stack. */
  fontMono?: string;
  radius: string;
  iconLibrary: IconLibrary;
  /** Accent color; left out when 'base' (none). */
  accent?: string;
  /** Chart color source; left out when 'accent'. */
  chartColor?: string;
  /** Left out when 'subtle'. */
  menuAccent?: string;
  /** The whole look as an `ivp1_` code, written when a dial is off its default, so `apply <theme>` keeps the dials. */
  preset?: string;
  /** Where blocks go. Default: next to `path` (`src/app/ui` → `src/app/blocks`). */
  blocksPath?: string;
  registry?: string;
}

export const CONFIG_FILE = 'components.json';
export const SCHEMA_URL = 'https://inlaylab.github.io/ivorie/schema/components.json';
const PREFIX = /^[a-z][a-z0-9]*$/;

export function readConfig(root: string): ComponentsJson {
  const file = join(root, CONFIG_FILE);
  if (!existsSync(file)) throw new Error('components.json not found — run "ivorie init"');
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch (err) {
    throw new Error(`components.json is not valid JSON: ${(err as Error).message}`);
  }
  return validateConfig(value);
}

export function validateConfig(value: unknown): ComponentsJson {
  if (!value || typeof value !== 'object') throw new Error('components.json: expected an object');
  const v = value as Record<string, unknown>;
  if (v['style'] !== undefined) throw new Error('components.json uses the 1.5 keys: run "npx ivorie migrate"');
  const str = (obj: Record<string, unknown>, key: string, name = key) => {
    if (typeof obj[key] !== 'string' || obj[key] === '') {
      throw new Error(`components.json: "${name}" must be a non-empty string`);
    }
    return obj[key] as string;
  };
  for (const key of ['path', 'theme', 'font', 'radius']) str(v, key);
  if (!PREFIX.test(str(v, 'prefix'))) {
    throw new Error(`components.json: "prefix" must match ${PREFIX.source}`);
  }
  const tw = v['tailwind'];
  if (!tw || typeof tw !== 'object') throw new Error('components.json: "tailwind" must be an object');
  str(tw as Record<string, unknown>, 'css', 'tailwind.css');
  str(tw as Record<string, unknown>, 'baseColor', 'tailwind.baseColor');
  if (!ICON_LIBRARIES.includes(v['iconLibrary'] as IconLibrary)) {
    throw new Error(`components.json: "iconLibrary" must be one of ${ICON_LIBRARIES.join(', ')}`);
  }
  if (v['registry'] !== undefined) str(v, 'registry');
  for (const key of ['fontHeading', 'fontMono', 'accent', 'chartColor', 'menuAccent', 'preset']) if (v[key] !== undefined) str(v, key);
  return v as unknown as ComponentsJson;
}
