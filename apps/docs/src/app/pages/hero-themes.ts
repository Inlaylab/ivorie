import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IvBorderBeam } from '@inlaylab/ivorie/border-beam';
import { IvButton } from '@inlaylab/ivorie/button';
import { THEMES, THEME_INFO, THEME_ORDER } from '../../generated/looks';
import { previewVars, type PlaygroundLook } from '../playground/playground-look';
import { Appearance } from '../shell/appearance';

/** How long the tour shows each theme. */
export const TOUR_STEP_MS = 2500;

/**
 * The bar on top of the Home hero window: the eight themes as tabs, a one-time tour through them, Pause, and a
 * link to the playground. The tour plays once when the hero comes into view, and stops for good when a person
 * acts in the hero, the tab hides or the hero scrolls away. It never starts under reduced motion.
 */
@Component({
  selector: 'docs-hero-themes',
  imports: [IvBorderBeam, IvButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'docs-chrome flex h-11 shrink-0 items-center gap-2 border-b px-1.5' },
  template: `
    <div role="radiogroup" aria-label="Theme" class="docs-seg flex min-w-0 flex-1">
      @for (t of themes; track t.name) {
        <label class="gap-2" [title]="t.note">
          <input type="radio" class="sr-only" name="hero-theme" [value]="t.name" [checked]="look().themeName() === t.name" (change)="pick(t.name)" />
          <!-- The theme's ground, accent and a chart color, from its own default colors. -->
          <span class="flex shrink-0 gap-0.5" [style]="vars()[t.name]" aria-hidden="true">
            <span class="docs-theme-dot" style="background: var(--background)"></span>
            <span class="docs-theme-dot" style="background: var(--primary)"></span>
            <span class="docs-theme-dot" style="background: var(--chart-3)"></span>
          </span>
          {{ t.label }}
          @if (look().themeName() === t.name) {
            <iv-border-beam />
            @if (playing()) {
              <span data-testid="tour-progress" class="docs-tour-fill" aria-hidden="true"></span>
            }
          }
        </label>
      }
    </div>
    <button
      ivButton
      type="button"
      variant="ghost"
      size="icon-sm"
      data-testid="tour-toggle"
      [attr.aria-label]="playing() ? 'Pause the tour' : 'Play the tour'"
      (click)="playing() ? stop() : play()"
    >
      @if (playing()) {
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
      } @else {
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5" /></svg>
      }
    </button>
    <a ivButton variant="ghost" size="sm" data-testid="hero-open" class="max-lg:hidden" routerLink="/playground" [queryParams]="{ preset: look().code() }">Open in playground</a>
  `,
})
export class HeroThemes {
  readonly look = input.required<PlaygroundLook>();
  /** The hero: the tour starts when it comes into view, and stops on a person's action inside it. */
  readonly root = input.required<HTMLElement>();

  private readonly appearance = inject(Appearance);
  protected readonly themes = THEME_ORDER.map((name) => ({ name, ...THEME_INFO[name] }));
  protected readonly vars = computed(() => {
    const dark = this.appearance.dark();
    return Object.fromEntries(THEME_ORDER.map((n) => [n, previewVars({ ...THEMES[n], density: 'default' }, dark)]));
  });
  protected readonly playing = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private left = 0;

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const destroy = inject(DestroyRef);
    destroy.onDestroy(() => clearTimeout(this.timer));
    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || typeof IntersectionObserver === 'undefined' || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const root = this.root();
      // An action in the bar is handled by its own control; anywhere else in the hero it ends the tour.
      const act = (e: Event) => {
        if (!host.contains(e.target as Node)) this.stop();
      };
      const hide = () => {
        if (doc.visibilityState === 'hidden') this.stop();
      };
      // Seen: a third of the hero in view, or, when the hero is taller than the screen, a third of the screen filled by it.
      let started = false;
      const observer = new IntersectionObserver(
        ([e]) => {
          const fill = e.rootBounds?.height ? e.intersectionRect.height / e.rootBounds.height : 0;
          const seen = e.isIntersecting && (e.intersectionRatio >= 0.3 || fill >= 0.3);
          if (seen && !started) {
            started = true;
            this.play();
          } else if (!seen) this.stop();
        },
        { threshold: [0, 0.05, 0.1, 0.2, 0.3] },
      );
      observer.observe(root);
      const events = ['pointerdown', 'focusin', 'keydown'];
      for (const type of events) root.addEventListener(type, act);
      doc.addEventListener('visibilitychange', hide);
      destroy.onDestroy(() => {
        observer.disconnect();
        for (const type of events) root.removeEventListener(type, act);
        doc.removeEventListener('visibilitychange', hide);
      });
    });
  }

  protected pick(name: (typeof THEME_ORDER)[number]): void {
    this.stop();
    this.look().pickTheme(name);
  }

  /** One lap: every other theme, then back to the one shown at the start. */
  protected play(): void {
    clearTimeout(this.timer);
    this.left = THEME_ORDER.length;
    this.playing.set(true);
    this.timer = setTimeout(this.step, TOUR_STEP_MS);
  }

  protected stop(): void {
    clearTimeout(this.timer);
    this.playing.set(false);
  }

  private readonly step = () => {
    const at = THEME_ORDER.indexOf(this.look().themeName()!);
    this.look().pickTheme(THEME_ORDER[(at + 1) % THEME_ORDER.length]);
    if (--this.left > 0) this.timer = setTimeout(this.step, TOUR_STEP_MS);
    else this.playing.set(false);
  };
}
