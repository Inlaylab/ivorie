import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { UrlSerializer, provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';
import { TrailingSlashUrlSerializer, routes } from './app.routes';
import { provideDocsHighlighter } from './highlighter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    { provide: UrlSerializer, useClass: TrailingSlashUrlSerializer },
    // Incremental hydration: the docs sidebar renders on the server and loads its code when the browser is idle.
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    // Code blocks in demos get Shiki colors; Shiki loads with the first one.
    provideDocsHighlighter(),
  ],
};
