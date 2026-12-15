import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Provider, inject } from '@angular/core';
import { IV_HIGHLIGHTER, IvHighlighter } from '@inlaylab/ivorie/code-block';
import type { HighlighterCore } from 'shiki/core';

// Loaded on the first code block, not with the page: Shiki's core, the JavaScript regex engine, two themes and
// the languages the demos use.
const LANGS = ['ts', 'typescript', 'html', 'bash', 'sh', 'json'];
let highlighter: Promise<HighlighterCore> | undefined;
function load(): Promise<HighlighterCore> {
  return (highlighter ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [import('shiki/themes/github-light-high-contrast.mjs'), import('shiki/themes/github-dark-high-contrast.mjs')],
        langs: [import('shiki/langs/typescript.mjs'), import('shiki/langs/html.mjs'), import('shiki/langs/bash.mjs'), import('shiki/langs/json.mjs')],
        engine: createJavaScriptRegexEngine(),
      }),
  ));
}

/** Colors the demos' code blocks with Shiki. Dark mode reads `--shiki-dark` (styles.css). */
export function provideDocsHighlighter(): Provider {
  // Browser only: the server renders plain code, so prerender and SSR never wait for Shiki.
  return { provide: IV_HIGHLIGHTER, useFactory: () => (isPlatformBrowser(inject(PLATFORM_ID)) ? highlight : null) };
}

const highlight: IvHighlighter = async (code, language) => {
  // Plain text, logs and terminal output keep the block's own color.
  if (!LANGS.includes(language)) return code.split('\n').map((content) => [{ content }]);
  const shiki = await load();
  const { tokens } = shiki.codeToTokens(code, { lang: language, themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' }, defaultColor: false });
  return tokens.map((line) => line.map((t) => ({ content: t.content, style: t.htmlStyle })));
};
