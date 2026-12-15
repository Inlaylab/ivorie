import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';
import PlaygroundPage from './playground';
import { PlaygroundLook } from './playground-look';
import { DEFAULT_PRESET, encodePreset } from './preset-code';
import { DOCS_PRESET } from './playground-look';
import { THEMES, THEME_ORDER } from '../../generated/looks';
import { Appearance } from '../shell/appearance';

// The playground starts on the default theme, which is also what `ivorie init` gives on its own.
const START = encodePreset(DOCS_PRESET);

@Component({ template: '' })
class Empty {}

/** Clicks one of the bar's buttons: Shuffle and Copy link sit on the bar, not in the More menu. */
async function fromBar(el: HTMLElement, testid: string) {
  const button = el.querySelector<HTMLButtonElement>(`button[data-testid="${testid}"]`)!;
  expect(button.textContent!.trim()).not.toBe('');
  button.click();
  await TestBed.inject(ApplicationRef).whenStable();
}

async function render(url = '/playground') {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'playground', component: PlaygroundPage },
        { path: '**', component: Empty },
      ]),
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  const fixture = TestBed.createComponent(PlaygroundPage);
  await fixture.whenStable();
  fixture.detectChanges();
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture, router };
}

const rail = (el: HTMLElement) => el.querySelector('aside')!;
const stage = (el: HTMLElement) => el.querySelector<HTMLElement>('section[aria-label="Preview"]')!;
const frame = (el: HTMLElement) => stage(el).querySelector<HTMLIFrameElement>('iframe')!;
// The commands live in the Get code dialog, which renders in the overlay container.
async function openCode(el: HTMLElement, fixture: { whenStable(): Promise<unknown> }) {
  if (!document.querySelector('[data-testid="command"]')) {
    el.querySelector<HTMLElement>('[data-testid="get-code"]')!.click();
    await fixture.whenStable();
  }
}
const command = () => document.querySelector('[data-testid="command"] [data-slot=command-value]')!.textContent!.trim();
const existing = () => document.querySelector<HTMLInputElement>('input[name="code-target"][value="existing"]')!;

/** The theme tiles above the preview: pick by value. */
const tile = (el: HTMLElement, name: string) => el.querySelector<HTMLInputElement>(`input[name="pg-theme"][value="${name}"]`)!;
async function pickTheme(el: HTMLElement, fixture: { whenStable(): Promise<unknown> }, name: string) {
  tile(el, name).click();
  await fixture.whenStable();
}
const option = (label: string) => [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent!.trim() === label)!;
/** A color dropdown in the rail (accent, base, chart): open it, pick by label. */
async function pickColor(el: HTMLElement, fixture: { whenStable(): Promise<unknown> }, key: string, label: string) {
  el.querySelector<HTMLButtonElement>(`aside [data-testid="color-${key}"] [data-slot="select-trigger"]`)!.click();
  await fixture.whenStable();
  option(label).click();
  await fixture.whenStable();
}

describe('PlaygroundPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.removeAttribute('style');
    document.documentElement.className = '';
    document.body.className = '';
    localStorage.clear();
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
  });

  it('the themes are tiles above the preview; the panel holds color, type and shape, dials; no "look" anywhere', async () => {
    const { el } = await render();
    expect(rail(el).querySelector('h2')!.textContent!.trim()).toBe('Customize');
    const title = el.querySelector('h1')!;
    expect(title.textContent).toBe('Playground');
    expect(rail(el).contains(title)).toBe(false);
    expect([...el.querySelectorAll<HTMLInputElement>('input[name="pg-theme"]')].map((i) => i.value)).toEqual([...THEME_ORDER]);
    expect(rail(el).querySelector('[data-testid="theme-select"]')).toBeNull();
    // Light tiles: colors from vars, no live parts, so no theme sheet loads for them.
    const frames = [...el.querySelectorAll<HTMLElement>('[data-testid="theme-preview"]')];
    expect(frames.map((f) => f.dataset['theme'])).toEqual([...THEME_ORDER]);
    for (const frame of frames) {
      expect(frame.style.getPropertyValue('--primary')).not.toBe('');
      expect(frame.style.getPropertyValue('--radius')).not.toBe('');
      const name = frame.dataset['theme']!;
      expect(frame.closest('label')!.querySelector('.docs-theme-name')!.textContent!.trim()).toBe(name[0].toUpperCase() + name.slice(1));
    }
    expect(el.querySelector('[data-testid="theme-preview"] button')).toBeNull();
    const titles = [...rail(el).querySelectorAll('.docs-rail-title')].map((t) => t.textContent!.trim());
    expect(titles).toEqual(['Color', 'Type and shape', 'Dials']);
    expect([...rail(el).querySelectorAll('[data-dial]')].map((d) => d.getAttribute('data-dial'))).toEqual([
      'density', 'contrast', 'motion', 'panels', 'rim', 'shadow', 'blur', 'ambient',
    ]);
    expect(rail(el).textContent).not.toMatch(/\blooks?\b/i);
  });

  it('the panel is closed at first, so the preview has the full width; Customize opens it', async () => {
    const { el, fixture } = await render();
    const toggle = el.querySelector<HTMLButtonElement>('[data-testid="customize"]')!;
    expect(toggle.getAttribute('aria-controls')).toBe(rail(el).id);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(rail(el).classList).toContain('hidden');
    expect(rail(el).classList).not.toContain('lg:flex');
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(rail(el).classList).toContain('lg:flex');
  });

  it('the control lists hold their sr-only inputs: positioned, so the page itself never scrolls', async () => {
    // sr-only is position: absolute. Without a positioned scroll body the inputs escape its clip
    // and stretch the page under the panes (1399px tall at a 910px window).
    const { el } = await render();
    expect(el.querySelector('[data-testid="controls-scroll"]')!.classList).toContain('relative');
  });

  it('tiles, swatches and segments change the preset; the width sits on the bar', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    const click = async (sel: string) => {
      el.querySelector<HTMLInputElement>(sel)!.click();
      await fixture.whenStable();
    };
    await pickTheme(el, fixture, 'bento');
    expect(look.preset()).toMatchObject({ theme: 'bento', accent: 'lime', font: 'outfit' });
    await pickColor(el, fixture, 'accent', 'Red');
    await pickColor(el, fixture, 'base', 'Olive');
    await click('input[name="rail-radius"][value="small"]');
    await click('input[name="rail-density"][value="compact"]');
    expect(look.preset()).toMatchObject({ theme: 'bento', accent: 'red', baseColor: 'olive', radius: 'small', density: 'compact' });
    expect(look.themeName()).toBe('bento');
    await click('input[name="pg-width"][value="mobile"]');
    fixture.detectChanges();
    expect(frame(el).style.width).toBe('390px');
  });

  it('the code dialog uses the shared command box for the command and the preset code, and no shadows', async () => {
    const { el, fixture } = await render();
    expect(rail(el).className).not.toMatch(/rounded/);
    await openCode(el, fixture);
    expect(document.querySelector('docs-command[data-testid="command"]')).not.toBeNull();
    expect(document.querySelector('docs-command[data-testid="preset-code"]')).not.toBeNull();
    expect(document.querySelector('pre[data-testid="code-box"]')!.classList).toContain('docs-pane');
    expect(el.querySelector('[class*="shadow-"]:not(.docs-stage *)')).toBeNull();
  });

  it('the start theme is slate: the plain commands', async () => {
    const { el, fixture } = await render();
    await openCode(el, fixture);
    expect(command()).toBe('npx ivorie@2.0 init');
    existing().click();
    await fixture.whenStable();
    expect(command()).toBe('npx ivorie@2.0 apply default');
  });

  it('picking the slate theme disables the dials slate keeps fixed', async () => {
    const { el, fixture } = await render();
    await pickTheme(el, fixture, 'slate');
    fixture.detectChanges();
    const row = (dial: string) => rail(el).querySelector<HTMLFieldSetElement>(`[data-dial="${dial}"]`)!;
    for (const dial of ['panels', 'blur', 'ambient']) expect(row(dial).disabled).toBe(true);
    expect(row('blur').textContent).toContain('Slate keeps blur fixed');
    expect(row('rim').disabled).toBe(false);
  });

  it('a removed theme in the URL picks its replacement', async () => {
    const code = encodePreset({ ...DEFAULT_PRESET, theme: 'maia' });
    const { el, fixture } = await render(`/playground?preset=${code}`);
    fixture.detectChanges();
    expect(el.querySelector<HTMLInputElement>('input[name="pg-theme"]:checked')!.value).toBe('clay');
  });

  it('picking Olive puts its code in the commands and the URL', async () => {
    const { el, fixture, router } = await render();
    fixture.debugElement.injector.get(PlaygroundLook).set({ baseColor: 'olive' });
    await fixture.whenStable();
    fixture.detectChanges();
    const code = encodePreset({ ...DOCS_PRESET, baseColor: 'olive' });
    await openCode(el, fixture);
    expect(command()).toBe(`npx ivorie@2.0 init --theme ${code}`);
    expect(document.querySelector('[data-testid="preset-code"] [data-slot=command-value]')!.textContent!.trim()).toBe(code);
    existing().click();
    await fixture.whenStable();
    expect(command()).toBe(`npx ivorie@2.0 apply ${code}`);
    expect(router.url).toBe(`/playground?preset=${code}`);
  });

  it('a preset in the URL is applied; a bad one gives the defaults', async () => {
    const code = encodePreset({
      ...DEFAULT_PRESET,
      theme: 'slate',
      baseColor: 'olive',
      font: 'inter',
      fontHeading: 'lora',
      radius: 'large',
      iconLibrary: 'lucide',
    });
    const good = await render(`/playground?preset=${code}`);
    expect(good.fixture.debugElement.injector.get(PlaygroundLook).preset().baseColor).toBe('olive');
    TestBed.resetTestingModule();
    const bad = await render('/playground?preset=garbage');
    expect(bad.fixture.debugElement.injector.get(PlaygroundLook).code()).toBe(START);
  });

  it('the stage is an iframe on the preview route; the page keeps the site style', async () => {
    const { el, fixture } = await render();
    fixture.debugElement.injector.get(PlaygroundLook).set({ baseColor: 'olive' });
    await fixture.whenStable();
    expect(frame(el).getAttribute('src')).toBe(
      'preview/scene/wall?preset=' + START,
    );
    expect(stage(el).style.getPropertyValue('--primary')).toBe('');
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
  });

  it('Shuffle changes the look and the URL, and keeps the icon set', async () => {
    const { el, fixture, router } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    look.set({ iconLibrary: 'tabler' });
    const before = look.code();
    await fromBar(el, 'shuffle');
    await fixture.whenStable();
    expect(look.code()).not.toBe(before);
    expect(look.preset().iconLibrary).toBe('tabler');
    expect(router.url).toBe(`/playground?preset=${look.code()}`);
  });

  it('a lock keeps its choice through shuffles; the rest change', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    const lock = (label: string) => rail(el).querySelector<HTMLButtonElement>(`button[aria-label="Lock ${label}"]`)!;
    expect(lock('accent').getAttribute('aria-pressed')).toBe('false');
    lock('accent').click();
    lock('mono font').click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Lock theme"]')!.click();
    await fixture.whenStable();
    expect(lock('accent').getAttribute('aria-pressed')).toBe('true');
    const before = look.preset();
    const seen = new Set<string>();
    let seed = 1;
    // A small fixed generator, so the run is the same every time.
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 8; i++) {
      fixture.componentInstance.shuffle(random);
      const p = look.preset();
      expect([p.theme, p.accent, p.fontMono]).toEqual([before.theme, before.accent, before.fontMono]);
      seen.add(`${p.baseColor} ${p.radius} ${p.font}`);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('shuffle sets the dials the theme takes, and locks keep a dial', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    look.pickTheme('glass');
    rail(el).querySelector<HTMLButtonElement>('button[aria-label="Lock blur"]')!.click();
    await fixture.whenStable();
    // 0.99 picks the last value of every list.
    fixture.componentInstance.shuffle(() => 0.99);
    const p = look.preset();
    expect(p.theme).toBe('tint');
    expect(p.density).toBe('roomy');
    expect(p.blur).toBe(THEMES.glass.blur);
    fixture.componentInstance.shuffle(() => 0.5);
    expect(look.preset().blur).toBe(THEMES.glass.blur);
  });

  it('Focus hides the site header, theme tiles, bar and rail; Esc, F or Exit focus bring them back', async () => {
    const { el, fixture } = await render();
    const html = document.documentElement;
    el.querySelector<HTMLButtonElement>('[data-testid="customize"]')!.click();
    await fixture.whenStable();
    expect(el.querySelector('aside')!.className).toContain('lg:flex');
    const toggle = el.querySelector<HTMLButtonElement>('[data-testid="focus"]')!;
    expect(toggle.hasAttribute('aria-pressed')).toBe(false);
    toggle.focus();
    toggle.click();
    await fixture.whenStable();
    // The pressed button goes away: focus moves to the one that takes its place.
    expect(document.activeElement?.getAttribute('data-testid')).toBe('focus-exit');
    expect(html.classList).toContain('docs-focus');
    expect(el.querySelector('[data-testid="pg-bar"]')).toBeNull();
    expect(el.querySelector('docs-theme-picker')).toBeNull();
    expect(el.querySelector('aside')!.className).not.toContain('lg:flex');
    const exit = el.querySelector<HTMLButtonElement>('[data-testid="focus-exit"]')!;
    expect(exit.textContent!.trim()).toBe('Exit focus');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(html.classList).not.toContain('docs-focus');
    expect(el.querySelector('[data-testid="focus-exit"]')).toBeNull();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    await fixture.whenStable();
    expect(html.classList).toContain('docs-focus');
    const exitAgain = el.querySelector<HTMLButtonElement>('[data-testid="focus-exit"]')!;
    exitAgain.focus();
    exitAgain.click();
    await fixture.whenStable();
    expect(html.classList).not.toContain('docs-focus');
    expect(document.activeElement?.getAttribute('data-testid')).toBe('focus');
  });

  it('shortcuts skip an open menu', async () => {
    const { fixture } = await render();
    const menu = document.createElement('div');
    menu.setAttribute('role', 'menu');
    const item = document.createElement('button');
    menu.append(item);
    document.body.append(menu);
    item.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    await fixture.whenStable();
    menu.remove();
    expect(document.documentElement.classList).not.toContain('docs-focus');
  });

  it('keys pressed in the preview frame reach the shortcuts; other windows are ignored', async () => {
    const { el, fixture } = await render();
    const send = (source: Window | null, origin = location.origin) =>
      window.dispatchEvent(new MessageEvent('message', { origin, source, data: { type: 'ivorie-preview-key', key: 'f' } }));
    send(window);
    send(frame(el).contentWindow, 'https://evil.test');
    await fixture.whenStable();
    expect(document.documentElement.classList).not.toContain('docs-focus');
    send(frame(el).contentWindow);
    await fixture.whenStable();
    expect(document.documentElement.classList).toContain('docs-focus');
  });

  it('leaving the page ends Focus', async () => {
    const { el, fixture } = await render();
    el.querySelector<HTMLButtonElement>('[data-testid="focus"]')!.click();
    await fixture.whenStable();
    fixture.destroy();
    expect(document.documentElement.classList).not.toContain('docs-focus');
  });

  it('a theme tile picks the theme and keeps your other choices out of it', async () => {
    const { el, fixture } = await render();
    expect(tile(el, 'nacre').checked).toBe(true);
    await pickTheme(el, fixture, 'bento');
    expect(fixture.debugElement.injector.get(PlaygroundLook).themeName()).toBe('bento');
    expect(tile(el, 'bento').checked).toBe(true);
  });

  it('the screen list switches the preview between the wall, real blocks and whole apps', async () => {
    const { el, fixture } = await render();
    const pick = async (label: string) => {
      el.querySelector<HTMLButtonElement>('[data-testid="screen"] [data-slot="select-trigger"]')!.click();
      await fixture.whenStable();
      option(label).click();
      await fixture.whenStable();
    };
    expect(frame(el).getAttribute('src')).toBe('preview/scene/wall?preset=' + START);
    await pick('Dashboard');
    expect(frame(el).getAttribute('src')).toBe('preview/block/dashboard-01?preset=' + START);
    await pick('AI chat app');
    expect(frame(el).getAttribute('src')).toBe('demo/ai-chat/');
    // Compare works on an app too.
    el.querySelector<HTMLButtonElement>('[data-testid="compare"]')!.click();
    await fixture.whenStable();
    expect([...stage(el).querySelectorAll('iframe')].map((f) => f.getAttribute('src'))).toEqual(['demo/ai-chat/', 'demo/ai-chat/']);
  });

  it('compare splits the preview: your look left, another theme right, a divider you can move by key', async () => {
    const { el, fixture } = await render();
    const toggle = el.querySelector<HTMLButtonElement>('[data-testid="compare"]')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const frames = [...stage(el).querySelectorAll<HTMLIFrameElement>('iframe')];
    expect(frames.length).toBe(2);
    expect(frames[1].getAttribute('src')).toBe('preview/scene/wall?preset=' + encodePreset(THEMES.slate));
    const divider = stage(el).querySelector<HTMLElement>('[role="separator"]')!;
    expect(divider.getAttribute('aria-valuenow')).toBe('50');
    divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await fixture.whenStable();
    expect(divider.getAttribute('aria-valuenow')).toBe('45');
    expect(stage(el).querySelector<HTMLElement>('[data-testid="compare-frame"]')!.style.clipPath).toMatch(/^inset\(0(px)? 0(px)? 0(px)? 45%\)$/);
  });

  it('the rail lists what you changed from the theme, each with its own reset', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    expect(rail(el).querySelector('[data-testid="changed"]')).toBeNull();
    look.set({ accent: 'rose', radius: 'large' });
    await fixture.whenStable();
    const chips = [...rail(el).querySelectorAll<HTMLElement>('[data-testid="changed"] [data-field]')];
    expect(chips.map((c) => c.getAttribute('data-field'))).toEqual(['accent', 'radius']);
    expect(chips[0].textContent).toContain('Rose');
    chips[0].querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(look.preset().accent).toBe(THEMES.nacre.accent);
    expect(look.preset().radius).toBe('large');
  });

  it('single keys: T next theme, D dark mode, S shuffle, ? lists them; never while typing', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    const appearance = fixture.debugElement.injector.get(Appearance);
    const key = (k: string, target: EventTarget = document.body) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    key('t');
    await fixture.whenStable();
    expect(look.themeName()).toBe(THEME_ORDER[1]);
    const dark = appearance.dark();
    key('d');
    expect(appearance.dark()).toBe(!dark);
    const before = look.code();
    key('s');
    expect(look.code()).not.toBe(before);
    const field = document.body.appendChild(document.createElement('input'));
    const now = look.code();
    key('s', field);
    expect(look.code()).toBe(now);
    field.remove();
    key('?');
    await fixture.whenStable();
    expect(document.querySelector('[data-testid="shortcuts"]')!.textContent).toContain('Next theme');
    expect(el).toBeTruthy();
  });

  it('accent, base and chart colors are picked the same way: a dropdown each, a color chip left of every item', async () => {
    const { el, fixture } = await render();
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    for (const key of ['accent', 'base', 'chart']) {
      const trigger = el.querySelector<HTMLButtonElement>(`aside [data-testid="color-${key}"] [data-slot="select-trigger"]`)!;
      expect(trigger, key).not.toBeNull();
      expect(trigger.querySelector('.docs-color-chip'), key).not.toBeNull();
    }
    expect(rail(el).querySelector('.docs-swatch')).toBeNull();
    el.querySelector<HTMLButtonElement>('aside [data-testid="color-chart"] [data-slot="select-trigger"]')!.click();
    await fixture.whenStable();
    expect(option('Gray').querySelector('.docs-color-chip')).not.toBeNull();
    option('Gray').click();
    await fixture.whenStable();
    expect(look.preset().chartColor).toBe('base');
    // A color pick keeps the theme selected.
    expect(look.themeName()).toBe('nacre');
    expect(tile(el, 'nacre').checked).toBe(true);
  });

  it('the bar has one main action, Get code; the C key still copies the init command', async () => {
    const { el, fixture } = await render();
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void (copied = t) } });
    const look = fixture.debugElement.injector.get(PlaygroundLook);
    look.pickTheme('bento');
    await fixture.whenStable();
    const bar = el.querySelector('[data-testid="pg-bar"]')!;
    expect(bar.querySelector('[data-testid="copy-init"]')).toBeNull();
    const main = [...bar.querySelectorAll<HTMLButtonElement>('button[data-variant="default"]')];
    expect(main.map((b) => b.textContent!.trim())).toEqual(['Get code']);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    await fixture.whenStable();
    expect(copied).toBe(`npx ivorie@2.0 init --theme ${look.code()}`);
  });

  it('Compare is labelled with text, not only an icon', async () => {
    const { el } = await render();
    expect(el.querySelector('[data-testid="compare"]')!.textContent!.trim()).toBe('Compare');
  });

  it('Copy link copies the page URL', async () => {
    const { el, fixture } = await render();
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void (copied = t) } });
    await fromBar(el, 'copy-link');
    await fixture.whenStable();
    expect(copied).toBe(location.href);
  });

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  });
});
