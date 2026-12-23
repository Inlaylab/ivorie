import { RenderMode, ServerRoute } from '@angular/ssr';

const PAGES = [
  '',
  'customers',
  'board',
  'calendar',
  'inbox',
  'settings',
  'settings/billing',
  'settings/team',
  'settings/api-keys',
  'sign-in',
  'sign-up',
  'forgot-password',
];

// The mock data is the same for everyone, so every page is built ahead of time. With data per user, use
// RenderMode.Server or RenderMode.Client for the pages behind sign-in.
export const serverRoutes: ServerRoute[] = [
  ...PAGES.map((path) => ({ path, renderMode: RenderMode.Prerender as const })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
