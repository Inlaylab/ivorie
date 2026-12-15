import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_ORDER } from '../../generated/looks';
import { PlaygroundLook } from '../playground/playground-look';
import HomePage from './home';
import { PAGES } from '../../generated/pages';
import { BLOCKS } from '../../generated/blocks';
import { CHANGELOG } from '../../generated/changelog';

const componentCount = PAGES.filter((p) => p.section === 'component').length;

async function render() {
  Object.defineProperty(document.defaultView!, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
  });
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(HomePage);
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture };
}

describe('HomePage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.removeAttribute('style');
  });

  it('uses the shared segmented control, its picked item never brand filled', async () => {
    const { el } = await render();
    const group = el.querySelector('[role=radiogroup][aria-label=Example]')!;
    expect(group.classList).toContain('docs-seg');
    // Native radios with one name: the browser gives them arrow keys and one tab stop.
    const radios = [...group.querySelectorAll<HTMLInputElement>('input[type=radio]')];
    expect(new Set(radios.map((r) => r.name)).size).toBe(1);
    expect(group.innerHTML).not.toMatch(/bg-primary/);
  });

  it('the theme picked in the hero changes only the code example', async () => {
    const { el, fixture } = await render();
    fixture.debugElement.injector.get(PlaygroundLook).pickTheme('slate');
    await fixture.whenStable();
    const stages = [...el.querySelectorAll<HTMLElement>('.docs-stage')];
    expect(stages.length).toBe(1);
    for (const stage of stages) {
      expect(stage.classList).toContain('theme-slate');
      expect(stage.style.getPropertyValue('--primary')).not.toBe('');
    }
    expect(document.body.classList).not.toContain('theme-slate');
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
  });

  it('the hero has the install command and the agent demo, with its own theme choice', async () => {
    const { el } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    expect(hero.querySelector('[data-testid="hero-command"]')!.textContent).toContain('npx ivorie@2.0 init');
    expect(hero.querySelector('docs-home-agent [data-testid="theme-select"]')).not.toBeNull();
    expect(el.querySelector('docs-home-workspace, iv-light-field, docs-line-signals')).toBeNull();
  });

  it('connect your agent: one setup per tool, the same as on the AI tools page', async () => {
    const { el, fixture } = await render();
    const section = el.querySelector('section[aria-labelledby="connect-title"]')!;
    const radios = [...section.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input')];
    expect(radios.map((r) => r.value)).toEqual(['claude', 'cursor', 'vscode', 'codex']);
    const page = await PAGES.find((p) => p.slug === 'mcp')!.load();
    const plain = (t: string) => t.replace(/\s+/g, '');
    const html = page.segments.map((s) => (s.kind === 'html' ? s.html : '')).join('');
    const documented = plain(new DOMParser().parseFromString(html, 'text/html').body.textContent!);
    for (const radio of radios) {
      radio.click();
      await fixture.whenStable();
      const code = section.querySelector('[data-testid="client-setup"] pre')!.textContent!;
      expect(documented).toContain(plain(code));
    }
    expect(section.querySelector('a[href="/docs/mcp"]')).not.toBeNull();
  });

  it('code beside its result: each tab shows the real source and the live demo', async () => {
    const { el, fixture } = await render();
    const section = el.querySelector('section[aria-labelledby="code-title"]')!;
    const tabs = [...section.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input')];
    expect(tabs.map((t) => t.value)).toEqual(['button', 'dialog', 'data-table']);
    await vi.waitFor(() => expect(section.querySelector('[data-testid="code-source"]')!.textContent).toContain('ivButton'));
    expect(section.querySelector('[data-testid="code-result"] demo-button')).not.toBeNull();
    tabs[1].click();
    await fixture.whenStable();
    await vi.waitFor(() => expect(section.querySelector('[data-testid="code-result"] demo-dialog')).not.toBeNull());
    expect(section.querySelector('[data-testid="code-command"]')!.textContent).toContain('add dialog');
    expect(section.querySelector('a[href="/docs/components"]')!.textContent).toMatch(/Browse all \d+ components/);
  });

  it('the line over the hero is the latest release, linked to its notes', async () => {
    const { el } = await render();
    const release = el.querySelector<HTMLAnchorElement>('[data-testid="release"]')!;
    expect(release.textContent).toContain(`v${CHANGELOG[0].version}`);
    expect(release.textContent).toContain(CHANGELOG[0].title);
    expect(release.getAttribute('href')).toBe(`/changelog#v${CHANGELOG[0].version.replaceAll('.', '-')}`);
  });

  it('the h1 names Angular and the agent; the hero states the counts', async () => {
    const { el } = await render();
    const h1 = el.querySelector('h1')!.textContent!;
    expect(h1).toMatch(/Angular/);
    expect(h1).toMatch(/agent/);
    const sub = el.querySelector('[data-testid="hero-sub"]')!.textContent!;
    expect(sub).toContain(`${componentCount} components`);
    expect(sub).toContain(`${BLOCKS.length} blocks`);
    expect(sub).toContain(`${THEME_ORDER.length} themes`);
    // What an evaluator compares on, on the first screen.
    expect(sub).toContain('shadcn/ui');
    expect(sub).toMatch(/signals/);
    expect(sub).toMatch(/zoneless Angular 22/);
  });

  it('has six sections in order: hero, agent setup, blocks, code, templates, close', async () => {
    const { el } = await render();
    const ids = [...el.querySelectorAll('section[aria-labelledby]')].filter((s) => !s.closest('docs-home-agent')).map((s) => s.getAttribute('aria-labelledby'));
    expect(ids).toEqual(['hero-title', 'connect-title', 'blocks-title', 'code-title', 'templates-title', 'close-title']);
    expect(el.querySelector('[data-testid="number"]')).toBeNull();
    // The heading speaks for itself: no label above it.
    expect(el.querySelector('.docs-eyebrow')).toBeNull();
  });

  it('the blocks: pick a screen to see it live, open it, or browse the whole catalogue', async () => {
    const { el, fixture } = await render();
    const section = el.querySelector('section[aria-labelledby="blocks-title"]')!;
    const radios = [...section.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input')];
    expect(radios.length).toBe(5);
    // Members is the hero's screen already.
    expect(radios.map((r) => r.value)).not.toContain('users-01');
    for (const radio of radios) {
      expect(BLOCKS.some((b) => b.name === radio.value), radio.value).toBe(true);
      radio.click();
      await fixture.whenStable();
      expect(section.querySelector('[data-testid="open-block"]')!.getAttribute('href')).toBe(`/blocks/${radio.value}`);
    }
    expect(section.querySelector('a[href="/blocks"]')!.textContent).toContain(`${BLOCKS.length} blocks`);
  });

  it('the templates: pick one to run its demo in the page, with its create command', async () => {
    const { el, fixture } = await render();
    const section = el.querySelector('section[aria-labelledby="templates-title"]')!;
    const radios = [...section.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input')];
    expect(radios.map((r) => r.value)).toEqual(['ai-chat', 'dashboard', 'landing']);
    for (const radio of radios) {
      radio.click();
      await fixture.whenStable();
      expect(section.querySelector('docs-command')!.textContent).toContain(`--template ${radio.value}`);
      expect(section.querySelector(`a[href="view/template/${radio.value}"]`)).not.toBeNull();
      const frames = [...section.querySelectorAll('[data-testid="template-frame"] iframe')];
      expect(frames.map((f) => f.getAttribute('src'))).toEqual([`demo/${radio.value}/`]);
      expect(frames[0].getAttribute('title')).toBeTruthy();
    }
    expect(section.querySelector('a[href="/docs/templates"]')).not.toBeNull();
  });

  it('the hero is the saffron field with the live demo set into it, not a photograph', async () => {
    const { el } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    expect(hero.classList).toContain('docs-field');
    expect(hero.querySelector('docs-home-agent')).not.toBeNull();
  });

  it('the hero has one action and no beam, glow, blur or gradient; the release line sits in the close', async () => {
    const { el } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    const links = [...hero.querySelectorAll('a[href^="/"]')].filter((a) => !a.closest('docs-home-agent'));
    expect(links.map((a) => a.getAttribute('href')!.split('#')[0])).toEqual(['/docs/installation']);
    expect(el.querySelector('section[aria-labelledby="close-title"] [data-testid="release"]')).not.toBeNull();
    expect(el.querySelector(':is([class*="beam"], [class*="glow"], [class*="blur"], [class*="gradient"]):not(.docs-stage *)')).toBeNull();
  });

  it('the close copies the command with a labelled button, not a small icon', async () => {
    const { el, fixture } = await render();
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void (copied = t) } });
    const close = el.querySelector('section[aria-labelledby="close-title"]')!;
    const button = close.querySelector<HTMLButtonElement>('[data-testid="close-copy"] button')!;
    expect(button.textContent!.trim()).toBe('Copy command');
    button.click();
    await fixture.whenStable();
    expect(copied).toBe(close.querySelector('[data-testid="close-command"]')!.textContent!.trim());
  });

  it('connect your agent is as tall as what it holds, with no reserved height', async () => {
    const { el } = await render();
    expect(el.querySelector('section[aria-labelledby="connect-title"]')!.className).not.toMatch(/min-h-/);
  });

  it('the close links Buy Me a Coffee', async () => {
    const { el } = await render();
    const coffee = el.querySelector('section[aria-labelledby="close-title"] [data-testid="coffee"]')!;
    expect(coffee.getAttribute('href')).toBe('https://buymeacoffee.com/bhavikbhensajaliya');
    expect(coffee.getAttribute('rel')).toBe('noreferrer');
  });

  it('has no axe violations in dark mode', async () => {
    document.documentElement.classList.add('dark');
    try {
      const { el } = await render();
      await expect(el).toHaveNoViolations();
    } finally {
      document.documentElement.classList.remove('dark');
    }
  }, 60_000);

  it('has no axe violations', async () => {
    const { el } = await render();
    await expect(el).toHaveNoViolations();
  }, 60_000);
});
