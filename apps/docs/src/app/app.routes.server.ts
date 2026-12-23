import { RenderMode, ServerRoute } from '@angular/ssr';
import { PAGES } from '../generated/pages';
import { BLOCKS } from '../generated/blocks';
import { SCENES } from './playground/scenes';
import { TEMPLATES } from './preview/templates';

// The smoke-ssr gate defines this (--define): it renders pages on request, so it skips the prerender.
declare const ivNoPrerender: boolean | undefined;

const routes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'docs/components', renderMode: RenderMode.Prerender },
  { path: 'playground', renderMode: RenderMode.Prerender },
  { path: 'blocks', renderMode: RenderMode.Prerender },
  { path: 'changelog', renderMode: RenderMode.Prerender },
  { path: 'roadmap', renderMode: RenderMode.Prerender },
  {
    path: 'docs/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PAGES.map((p) => ({ slug: p.slug })),
  },
  {
    path: 'preview/:kind/:name',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => [
      ...SCENES.map((s) => ({ kind: 'scene', name: s.value })),
      ...BLOCKS.map((b) => ({ kind: 'block', name: b.name })),
    ],
  },
  // A block's own nav, inside the preview frame: rendered in the browser only.
  { path: 'preview/:kind/:name/**', renderMode: RenderMode.Client },
  {
    path: 'view/:kind/:name',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => [
      ...TEMPLATES.map((t) => ({ kind: 'template', name: t.name })),
      ...BLOCKS.map((b) => ({ kind: 'block', name: b.name })),
    ],
  },
  {
    path: 'blocks/:name',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => BLOCKS.map((b) => ({ name: b.name })),
  },
  { path: 'not-found', renderMode: RenderMode.Prerender },
  // Redirects (docs to docs/installation, the short /components and /templates); must not get the 404 status of '**'.
  { path: 'docs', renderMode: RenderMode.Prerender },
  { path: 'components', renderMode: RenderMode.Prerender },
  { path: 'templates', renderMode: RenderMode.Prerender },
  { path: 'all', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

export const serverRoutes: ServerRoute[] =
  typeof ivNoPrerender === 'undefined'
    ? routes
    : routes.map((r) =>
        r.renderMode === RenderMode.Prerender ? { path: r.path, renderMode: RenderMode.Server } : r,
      );
