// The cn-* hook classes used by the library sources.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const UI = 'projects/ui';
export const STYLES = join(UI, 'styles');
export const HOOK = /(?<![\w-])cn-[a-z0-9-]*[a-z0-9]/g;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'styles' || name === 'testing' ? [] : sources(path);
    return /\.(ts|html)$/.test(name) && !name.endsWith('.spec.ts') ? [path] : [];
  });
}

/** Themes that only serve as a base for own themes: generated like the rest, but not shipped. */
export const BASE_ONLY = 'tools/styles/base';
const SOURCE_ONLY = new Set(['maia', 'nova']);

/** Where a generated theme file lives. */
export const themePath = (name: string) => join(SOURCE_ONLY.has(name) ? BASE_ONLY : STYLES, `theme-${name}.css`);

/** Theme names with a generated file in projects/ui/styles (`theme-<name>.css`). */
export const themeNames = (): string[] => readdirSync(STYLES).flatMap((f) => /^theme-([a-z]+)\.css$/.exec(f)?.[1] ?? []);

export const writeTheme = (name: string, css: string): void => writeFileSync(themePath(name), css);

export function uiHooks(): Set<string> {
  return new Set(sources(UI).flatMap((file) => readFileSync(file, 'utf8').match(HOOK) ?? []));
}
