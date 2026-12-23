import { RenderMode, ServerRoute } from '@angular/ssr';
import { POSTS } from './content.generated';

// Every page is built ahead of time. Only an unknown address reaches the server, which answers 404.
export const serverRoutes: ServerRoute[] = [
  ...['', 'blog', 'changelog', 'privacy', 'terms', 'contact', 'waitlist'].map((path) => ({
    path,
    renderMode: RenderMode.Prerender as const,
  })),
  { path: 'blog/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => POSTS.map(({ slug }) => ({ slug })) },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
