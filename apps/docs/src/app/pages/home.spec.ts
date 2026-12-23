import { DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_ORDER } from '../../generated/looks';
import { PlaygroundLook } from '../playground/playground-look';
import HomePage from './home';
import { PAGES } from '../../generated/pages';
import { BLOCKS } from '../../generated/blocks';
import { CHANGELOG } from '../../generated/changelog';
import { TEMPLATES } from '../preview/templates';
import { AGENT_RUNS } from './home-agent-runs';

const TEMPLATE_COUNT = TEMPLATES.length;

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

  it('the look changes only the code example', async () => {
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

  it('the hero has the install command, starts in Nacre, and its window has the theme bar', async () => {
    const { el, fixture } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    expect(hero.querySelector('[data-testid="hero-command"]')!.textContent).toContain('npx ivorie@2.0 init');
    expect(hero.querySelector('[data-testid="hero-window"] docs-hero-themes')).not.toBeNull();
    expect(hero.querySelector('[data-testid="theme-select"]')).toBeNull();
    expect(fixture.debugElement.injector.get(PlaygroundLook).themeName()).toBe('nacre');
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

  it('the code example shows the demo on the plain page: no ground or card behind it', async () => {
    const { el } = await render();
    const stage = el.querySelector('section[aria-labelledby="code-title"] .docs-stage')!;
    expect(stage.matches('.docs-ground, .docs-specimen')).toBe(false);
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
    // The key word in the accent color, as product heroes do; no logo, band or drawing.
    const mark = el.querySelector('h1 span.docs-mark[data-testid="angular-mark"]')!;
    expect(mark.textContent).toBe('Angular');
    expect(el.querySelector('h1 svg, h1 img')).toBeNull();
    // Two tones: the key word in blue, the middle quiet, the end in the text color.
    expect(el.querySelector('h1 .docs-quiet-line')!.textContent!.trim()).toBe('UI your agent');
    // The two tones are spans; the words between them keep their space.
    expect(h1.replace(/\s+/g, ' ').trim()).toBe('Angular UI your agent can build with.');
    const sub = el.querySelector('[data-testid="hero-sub"]')!.textContent!;
    // What an Angular team checks first.
    expect(sub.trim()).toMatch(/^For Angular 22: signals, zoneless, SSR\./);
    expect(sub).toContain(`${componentCount} components`);
    expect(sub).toContain(`${BLOCKS.length} blocks`);
    expect(sub).toContain(`${THEME_ORDER.length} themes`);
    // What an evaluator compares on, on the first screen.
    expect(sub).toContain('shadcn/ui');
  });

  it('has eight sections in order: hero, facts, agent setup, code, templates, releases, questions, close', async () => {
    const { el } = await render();
    const ids = [...el.querySelectorAll('section[aria-labelledby]')].filter((s) => !s.closest('docs-home-agent')).map((s) => s.getAttribute('aria-labelledby'));
    expect(ids).toEqual(['hero-title', 'facts-title', 'connect-title', 'code-title', 'templates-title', 'releases-title', 'faq-title', 'close-title']);
    expect(el.querySelector('[data-testid="number"]')).toBeNull();
    // The heading speaks for itself: no label above it.
    expect(el.querySelector('.docs-eyebrow')).toBeNull();
  });

  it('the facts under the hero are real: counts from generated data, then accessibility and license', async () => {
    const { el } = await render();
    // A rolling number draws every digit; its words for screen readers are the number.
    const said = (v: Element) => (v.querySelector('.sr-only') ?? v).textContent!.trim();
    const facts = [...el.querySelectorAll('section[aria-labelledby="facts-title"] ul > li > a')].map((a) => `${said(a.querySelector('[data-fact="value"]')!)} ${a.querySelector('[data-fact="label"]')!.textContent!.trim()}`);
    expect(facts).toEqual([
      `${componentCount} components`,
      `${BLOCKS.length} blocks`,
      `${THEME_ORDER.length} themes`,
      `${TEMPLATE_COUNT} app templates`,
      'AA WCAG 2.2, axe in every test',
      'MIT free, the source is yours',
    ]);
  });

  it('each fact links to what it counts', async () => {
    const { el } = await render();
    const links = [...el.querySelectorAll<HTMLAnchorElement>('section[aria-labelledby="facts-title"] ul > li > a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/docs/components',
      '/blocks',
      '/playground',
      '/docs/templates',
      '/docs/accessibility',
      'https://github.com/Inlaylab/ivorie/blob/main/LICENSE',
    ]);
    expect(links[5].target).toBe('_blank');
    expect(links[5].rel).toBe('noreferrer');
  });

  it('the four counts roll up from zero, as digits', async () => {
    const { el } = await render();
    const numbers = [...el.querySelectorAll('section[aria-labelledby="facts-title"] iv-animated-number')];
    expect(numbers.length).toBe(4);
    for (const n of numbers) expect(n.querySelector('[data-slot="animated-number-digit"]')).not.toBeNull();
  });

  it('no wall of parts: the hero window is the one product shot, both catalogues one click away under the numbers', async () => {
    const { el } = await render();
    expect(el.querySelector('section[aria-labelledby="wall-title"]')).toBeNull();
    expect(el.querySelector('[src*="preview/scene/wall"]')).toBeNull();
    const facts = el.querySelector('section[aria-labelledby="facts-title"]')!;
    const browse = [...facts.querySelectorAll('a')].filter((a) => a.textContent!.includes('Browse all'));
    expect(browse.map((a) => [a.getAttribute('href'), a.textContent!.trim()])).toEqual([
      ['/docs/components', `Browse all ${componentCount} components`],
      ['/blocks', `Browse all ${BLOCKS.length} blocks`],
    ]);
  });

  it('connect your agent: one black band, the setup under the heading, the agent run beside it', async () => {
    const { el } = await render();
    const section = el.querySelector('section[aria-labelledby="connect-title"]')!;
    expect(section.classList).toContain('docs-ink');
    const [left, right] = [...section.querySelector('.docs-rail')!.children];
    expect(left.querySelector('h2#connect-title')).not.toBeNull();
    expect(left.querySelector('[role="radiogroup"][aria-label="AI tool"]')).not.toBeNull();
    expect(left.querySelector('[data-testid="client-setup"]')).not.toBeNull();
    expect(right.matches('docs-home-agent') || right.querySelector('docs-home-agent')).toBeTruthy();
  });

  it('the last three releases, each linked to its notes', async () => {
    const { el } = await render();
    const links = [...el.querySelectorAll<HTMLAnchorElement>('section[aria-labelledby="releases-title"] li a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(CHANGELOG.slice(0, 3).map((r) => `/changelog#v${r.version.replaceAll('.', '-')}`));
    for (const [i, a] of links.entries()) expect(a.textContent).toContain(CHANGELOG[i].title);
  });

  it('answers six questions a first-time visitor asks', async () => {
    const { el } = await render();
    const questions = [...el.querySelectorAll('section[aria-labelledby="faq-title"] iv-accordion-trigger')].map((t) => t.textContent!.trim());
    expect(questions).toEqual([
      'Is Ivorie free?',
      'Which Angular version does it need?',
      'Should I install the package or copy the source?',
      'How does it relate to shadcn/ui?',
      'Can I change the look?',
      'Does it work with AI coding tools?',
    ]);
  });

  it('the header leaves the field color once the hero scrolls away', async () => {
    let report: (entries: { isIntersecting: boolean }[]) => void = () => {};
    const real = globalThis.IntersectionObserver;
    // Keeps the callback that watches the hero; @defer watches other elements.
    globalThis.IntersectionObserver = class {
      constructor(private readonly cb: typeof report) {}
      observe(el: Element) {
        if (el.matches('section[aria-labelledby="hero-title"]')) report = this.cb;
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    const shell = document.createElement('div');
    shell.className = 'docs-shell';
    document.body.append(shell);
    try {
      const { fixture } = await render();
      shell.append(fixture.nativeElement);
      report([{ isIntersecting: false }]);
      expect(shell.classList).toContain('docs-past-field');
      report([{ isIntersecting: true }]);
      expect(shell.classList).not.toContain('docs-past-field');
    } finally {
      globalThis.IntersectionObserver = real;
      shell.remove();
    }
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

  it('the hero is black in dark mode and white in light, with the live demo set into it', async () => {
    const { el } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    // docs-field-auto is the black field only under html.dark; in light the hero is the white page.
    expect(hero.classList).toContain('docs-field-auto');
    expect(hero.classList).not.toContain('docs-field');
    expect(hero.classList).not.toContain('dark');
    expect(hero.querySelector('[data-testid="hero-window"]')).not.toBeNull();
  });

  it('the hero window: the main parts, live, in the site mode, with a theme bar; phones skip it', async () => {
    const { el, fixture } = await render();
    for (const block of await fixture.getDeferBlocks()) await block.render(DeferBlockState.Complete);
    const win = el.querySelector('[data-testid="hero-window"]')!;
    expect(win.classList).toContain('max-sm:hidden');
    // One control: the themes. No screens, no Preview or Code.
    expect(win.querySelector('[role="radiogroup"][aria-label="Theme"]')).not.toBeNull();
    expect(win.querySelector('[role="tablist"], .docs-window-bar')).toBeNull();
    const src = win.querySelector('iframe')!.getAttribute('src')!;
    expect(src).toContain('preview/scene/showcase');
    // A new theme sweeps in.
    expect(src).toContain('&sweep=1');
    // It follows the site's light or dark mode.
    expect(src).not.toContain('dark=1');
  });

  it('the hero has one action and no glow, blur or gradient; the one beam marks the picked theme', async () => {
    const { el } = await render();
    const hero = el.querySelector('section[aria-labelledby="hero-title"]')!;
    const links = [...hero.querySelectorAll('a[href^="/"]')].filter((a) => !a.closest('docs-home-agent, docs-hero-themes'));
    // The header has Get started; the hero's one action opens the themes.
    expect(links.map((a) => a.getAttribute('href')!.split('#')[0])).toEqual(['/playground']);
    expect(links[0].textContent!.trim()).toBe('Try the themes');
    expect(el.querySelector('section[aria-labelledby="close-title"] [data-testid="release"]')).not.toBeNull();
    expect(el.querySelector(':is([class*="beam"], [class*="glow"], [class*="blur"], [class*="gradient"]):not(.docs-stage *, docs-hero-themes *)')).toBeNull();
    expect(el.querySelectorAll('docs-hero-themes iv-border-beam').length).toBe(1);
  });

  it('no drawings on the home page: every shape on it means something', async () => {
    const { el } = await render();
    expect(el.querySelector('.docs-hero-rings, [data-drawing]')).toBeNull();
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
