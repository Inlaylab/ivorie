import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, resource, signal, viewChild } from '@angular/core';
import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { OverlayContainer } from '@angular/cdk/overlay';
import { RouterLink } from '@angular/router';
import { IV_ACCORDION_IMPORTS } from '@inlaylab/ivorie/accordion';
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvSkeleton } from '@inlaylab/ivorie/skeleton';
import { BLOCKS } from '../../generated/blocks';
import { CHANGELOG } from '../../generated/changelog';
import { IVORIE } from '../../generated/cli';
import { DEMOS } from '../../generated/demos';
import { THEME_ORDER } from '../../generated/looks';
import { PAGES } from '../../generated/pages';
import { PlaygroundLook } from '../playground/playground-look';
import { PreviewFrame } from '../preview/preview-frame';
import { TemplateFrame } from '../preview/template-frame';
import { TEMPLATES } from '../preview/templates';
import { COFFEE_URL } from '../shell/site-header';
import { Command } from '../ui/command';
import { CopyButton } from '../ui/copy-button';
import { TrustedHtmlPipe } from '../ui/trusted-html.pipe';
import { HeroThemes } from './hero-themes';
import { HomeAgent } from './home-agent';
import { AGENT_RUNS } from './home-agent-runs';

/** How each AI tool starts the MCP server, as on the AI tools page. */
const CLIENTS = [
  { id: 'claude', label: 'Claude Code', where: 'In your terminal', code: 'claude mcp add --scope project ivorie -- npx -y ivorie@latest mcp' },
  { id: 'cursor', label: 'Cursor', where: 'In .cursor/mcp.json', code: `{
  "mcpServers": {
    "ivorie": { "command": "npx", "args": ["-y", "ivorie@latest", "mcp"] }
  }
}` },
  { id: 'vscode', label: 'VS Code', where: 'In .vscode/mcp.json', code: `{
  "servers": {
    "ivorie": { "command": "npx", "args": ["-y", "ivorie@latest", "mcp"] }
  }
}` },
  { id: 'codex', label: 'Codex', where: 'In .codex/config.toml', code: `[mcp_servers.ivorie]
command = "npx"
args = ["-y", "ivorie@latest", "mcp"]` },
];

/** Questions a first-time visitor asks, answered in a sentence or two. */
const FAQ = [
  { q: 'Is Ivorie free?', a: 'Yes. The package, the CLI, the blocks and the templates are MIT licensed.' },
  { q: 'Which Angular version does it need?', a: 'Angular 22 and Tailwind CSS 4.3. Every part is standalone, zoneless, built on signals and safe to render on the server.' },
  { q: 'Should I install the package or copy the source?', a: 'Install @inlaylab/ivorie to get updates from npm. Run ivorie add to own the source and change it; ivorie diff shows what changed upstream since.' },
  { q: 'How does it relate to shadcn/ui?', a: 'It is a port: the same classes, variants and behavior, with keyboard and ARIA from Radix. Ivorie adds its own themes, AI parts, blocks and app templates.' },
  { q: 'Can I change the look?', a: 'Pick a theme, an accent, a base color, fonts and corners on the playground, then apply it with one command. Every color is a CSS variable in theme.css.' },
  { q: 'Does it work with AI coding tools?', a: 'Yes. An MCP server, an AGENTS.md section, an agent skill and llms.txt give your agent the components and their docs.' },
];

@Component({
  selector: 'docs-home',
  imports: [IV_ACCORDION_IMPORTS, IvAnimatedNumber, Command, RouterLink, NgComponentOutlet, NgTemplateOutlet, IvButton, IvSkeleton, TrustedHtmlPipe, CopyButton, HeroThemes, HomeAgent, PreviewFrame, TemplateFrame],
  providers: [PlaygroundLook],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <!-- The poster: the headline and one line under it, the two actions beside them, then the main parts live
         in one window. The header has Get started, so the hero's action opens the themes. -->
    <section #hero aria-labelledby="hero-title" class="docs-field-auto docs-field-top docs-hero">
      <div class="docs-hero-head">
        <div class="flex flex-col gap-6">
          <h1 id="hero-title" class="docs-poster"><span data-testid="angular-mark" class="docs-mark">Angular</span>&ngsp;<span class="docs-quiet-line">UI your agent</span><br class="max-sm:hidden" /> can build with.</h1>
          <p class="docs-lead max-w-[40rem] text-pretty" data-testid="hero-sub">
            For Angular 22: signals, zoneless, SSR. shadcn/ui, ported. {{ componentCount }} components, {{ blockCount }} blocks and {{ themeCount }} themes, as a package or as source in your app.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3 max-sm:w-full">
          <docs-command data-testid="hero-command" class="w-full sm:w-72" [command]="install" />
          <a ivButton size="lg" routerLink="/playground" class="h-11 text-base max-sm:w-full">Try the themes</a>
        </div>
      </div>
      <!-- The window: the main parts, live, in one grid that fits it, under a bar of the eight themes. -->
      <div data-testid="hero-window" class="docs-hero-screen min-w-0 max-sm:hidden">
        <div class="docs-hero-frame docs-window flex flex-col">
          <!-- The server renders the bar; its code loads when the page is idle, off the first load. -->
          @defer (on immediate; hydrate on idle) {
            <docs-hero-themes [look]="look" [root]="hero" />
          } @placeholder {
            <div class="h-11 shrink-0 border-b" aria-hidden="true"></div>
          }
          @defer (on viewport) {
            <docs-preview-frame class="min-h-0 flex-1" bare sweep path="preview/scene/showcase" [code]="look.code()" label="Ivorie components, live" />
          } @placeholder {
            <div class="bg-muted min-h-0 flex-1" aria-hidden="true"></div>
          }
        </div>
      </div>
    </section>

    <div class="flex flex-col gap-20 py-20 md:gap-32 md:py-32">
      <!-- Facts, not claims: counts from the generated data, set as a row of numerals. Each links to what it
           counts, so it can be checked. The counts roll up once, as they come into view. -->
      <section aria-labelledby="facts-title" class="docs-rail w-full px-(--docs-gutter)">
        <h2 id="facts-title" class="sr-only">Ivorie in numbers</h2>
        <ul class="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 xl:grid-cols-6">
          @for (f of facts; track f.label) {
            <li>
              <ng-template #fact>
                <span data-fact="value" class="docs-numeral">
                  @if (f.count) {
                    <iv-animated-number [value]="f.value" [from]="0" animation="roll" />
                  } @else {
                    {{ f.value }}
                  }
                </span>
                <span data-fact="label" class="text-muted-foreground text-sm text-pretty group-hover:text-foreground group-hover:underline underline-offset-4">{{ f.label }}</span>
              </ng-template>
              @if (f.external) {
                <a class="group flex min-h-11 flex-col gap-2" [href]="f.link" target="_blank" rel="noreferrer"><ng-container [ngTemplateOutlet]="fact" /></a>
              } @else {
                <a class="group flex min-h-11 flex-col gap-2" [routerLink]="f.link"><ng-container [ngTemplateOutlet]="fact" /></a>
              }
            </li>
          }
        </ul>
        <!-- The catalogues, one click away: the hero window is the one product shot. -->
        <div class="mt-10 flex flex-wrap gap-3 max-sm:flex-col">
          <a ivButton variant="outline" routerLink="/docs/components" class="max-sm:h-11 max-sm:w-full">Browse all {{ componentCount }} components</a>
          <a ivButton variant="outline" routerLink="/blocks" class="max-sm:h-11 max-sm:w-full">Browse all {{ blockCount }} blocks</a>
        </div>
      </section>

      <!-- The one black band: the setup on the left, what the agent then does on the right. -->
      <section aria-labelledby="connect-title" class="docs-ink dark">
        <div class="docs-rail grid w-full gap-12 px-(--docs-gutter) py-20 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div class="flex min-w-0 flex-col items-start gap-6">
            <h2 id="connect-title" class="docs-section-title text-balance">Connect your agent</h2>
            <p class="docs-lead max-w-[34rem] text-pretty">The MCP server lists components, reads their docs and adds them to your app. <code class="font-mono text-base">ivorie init</code> also writes AGENTS.md.</p>
            <div role="radiogroup" aria-label="AI tool" class="docs-seg flex">
              @for (c of clients; track c.id) {
                <label>
                  <input type="radio" class="sr-only" name="home-client" [value]="c.id" [checked]="client().id === c.id" (change)="client.set(c)" />
                  {{ c.label }}
                </label>
              }
            </div>
            <div data-testid="client-setup" class="docs-pane w-full min-w-0 rounded-(--docs-radius)">
              <div class="flex items-center justify-between gap-2 py-1 ps-4 pe-1">
                <span class="text-muted-foreground text-sm">{{ client().where }}</span>
                <docs-copy-button [text]="client().code" [label]="'Copy the ' + client().label + ' setup'" />
              </div>
              <pre tabindex="0" class="text-foreground overflow-x-auto px-4 pb-4 font-mono text-sm leading-relaxed">{{ client().code }}</pre>
            </div>
            <a routerLink="/docs/mcp" class="hover:text-(--brand) inline-flex min-h-11 items-center font-bold underline underline-offset-4">Set up AI tools</a>
          </div>
          <!-- The server renders the finished run; its code loads when the page is idle. -->
          @defer (on immediate; hydrate on idle) {
            <docs-home-agent [(run)]="run" />
          } @placeholder {
            <div class="min-h-[28rem]" aria-hidden="true"></div>
          }
        </div>
      </section>

      <!-- The code you copy, beside what it renders, in the theme picked above. -->
      <section aria-labelledby="code-title" class="docs-rail flex w-full flex-col gap-8 px-(--docs-gutter)">
        <div class="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 id="code-title" class="docs-section-title text-balance">The code you copy is the code you see</h2>
          <div class="flex flex-col items-start gap-6">
            <p class="text-muted-foreground max-w-[34rem] text-pretty">Import a part from the package, or let the CLI write its source into your app. Either way it is this file.</p>
            <div role="radiogroup" aria-label="Example" class="docs-seg flex w-fit">
              @for (t of codeTabs; track t.name) {
                <label>
                  <input type="radio" class="sr-only" name="home-code" [value]="t.name" [checked]="codeTab() === t.name" (change)="codeTab.set(t.name)" />
                  {{ t.label }}
                </label>
              }
            </div>
          </div>
        </div>
        <div class="docs-pane grid overflow-hidden rounded-(--docs-radius) lg:grid-cols-2">
          <div class="docs-code relative min-w-0">
            @if (example.value(); as ex) {
              <docs-copy-button class="bg-card absolute top-2 right-2 z-10" [text]="ex.source.raw" />
              <div data-testid="code-source" class="max-h-112 overflow-auto lg:h-0 lg:max-h-none lg:min-h-full [&_.shiki]:!pt-12" [innerHTML]="ex.source.code | trustedHtml"></div>
            } @else {
              <iv-skeleton class="block h-80 w-full rounded-none" />
            }
          </div>
          <div
            #codeStage
            data-testid="code-result"
            class="docs-stage docs-preview docs-demo theme-nacre flex min-h-96 min-w-0 items-center justify-center overflow-x-auto p-4 sm:p-8 *:grid *:w-full *:grid-cols-1 *:justify-items-center"
          >
            @if (example.value(); as ex) {
              <ng-container [ngComponentOutlet]="ex.demo" />
            }
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <docs-command data-testid="code-command" class="w-full max-w-sm" [command]="codeCommand()" />
          <a routerLink="/docs/cli" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">CLI guide</a>
          <a ivButton variant="outline" routerLink="/docs/components" class="max-sm:h-11 max-sm:w-full sm:ml-auto">Browse all {{ componentCount }} components</a>
        </div>
      </section>

      <!-- A whole app, running: the same build as its live demo, set into a band from the left edge of the screen. -->
      <section aria-labelledby="templates-title" class="docs-bleed-start">
        <div class="flex min-w-0 flex-col items-start gap-4">
          <h2 id="templates-title" class="docs-section-title text-balance">Start from a whole app</h2>
          <p class="text-muted-foreground text-pretty">One command makes a complete app, with the parts it uses copied into it.</p>
          <div role="radiogroup" aria-label="Template" class="docs-seg mt-4 flex w-fit">
            @for (t of templates; track t.name) {
              <label>
                <input type="radio" class="sr-only" name="home-template" [value]="t.name" [checked]="template().name === t.name" (change)="template.set(t)" />
                {{ t.title }}
              </label>
            }
          </div>
          <p class="text-foreground text-pretty">{{ template().text }}</p>
          <!-- Longer than a phone: it wraps instead of truncating. -->
          <docs-command class="!h-auto w-full [&_[data-slot=command-text]]:py-2 [&_[data-slot=command-text]]:whitespace-normal" [command]="template().command" />
          <!-- Two links as one group: their 44px targets touch, so no gap. -->
          <div class="flex flex-col items-start">
            <a [href]="'view/template/' + template().name" target="_blank" rel="noreferrer" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">Open the live demo<span class="sr-only"> of {{ template().title }}</span></a>
            <a routerLink="/docs/templates" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">What is in each template</a>
          </div>
        </div>
        <div data-testid="template-frame" class="docs-pane h-[36rem] pt-8 pe-4 sm:pe-8 lg:h-[48rem]">
          <!-- One frame per template: pointing one frame at a new page would add a step to the Back button. -->
          @for (t of [template()]; track t.name) {
            <docs-template-frame class="h-full" [name]="t.name" [code]="look.code()" [label]="t.title + ', live'" />
          }
        </div>
      </section>

      <!-- The last three releases: the version large, its date and what it brought. -->
      <section aria-labelledby="releases-title" class="docs-rail flex w-full flex-col gap-8 px-(--docs-gutter)">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 id="releases-title" class="docs-section-title text-balance">Recent releases</h2>
          <a routerLink="/changelog" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">Full changelog</a>
        </div>
        <ol class="grid gap-x-8 gap-y-10 md:grid-cols-3">
          @for (r of releases; track r.version) {
            <li>
              <a routerLink="/changelog" [fragment]="r.anchor" class="group flex flex-col gap-2">
                <span class="docs-numeral group-hover:text-(--brand)">v{{ r.version }}</span>
                <span class="text-muted-foreground text-sm">{{ r.date }}</span>
                <span class="text-pretty group-hover:underline group-hover:underline-offset-4">{{ r.title }}</span>
              </a>
            </li>
          }
        </ol>
      </section>

      <!-- Questions: the heading on the left, the answers on the right. -->
      <section aria-labelledby="faq-title" class="docs-rail grid w-full gap-8 px-(--docs-gutter) lg:grid-cols-2 lg:gap-16">
        <h2 id="faq-title" class="docs-section-title text-balance">Questions</h2>
        <iv-accordion>
          @for (f of faq; track f.q) {
            <iv-accordion-item [value]="f.q">
              <iv-accordion-trigger class="text-base">{{ f.q }}</iv-accordion-trigger>
              <iv-accordion-content><p class="text-muted-foreground max-w-[34rem] text-pretty">{{ f.a }}</p></iv-accordion-content>
            </iv-accordion-item>
          }
        </iv-accordion>
      </section>
    </div>

    <!-- Close: the second field. One line, the command itself at headline size, one action, and a way to support the work. -->
    <section aria-labelledby="close-title" class="docs-field dark">
      <div class="docs-rail flex flex-col items-start gap-8 px-(--docs-gutter) py-20 md:py-32">
        <h2 id="close-title" class="docs-section-title text-balance">Install Ivorie with one command</h2>
        <p data-testid="close-command" class="max-w-full font-mono text-[clamp(1.25rem,6vw,6rem)] leading-none">{{ install }}</p>
        <div class="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <docs-copy-button data-testid="close-copy" [text]="install" label="Copy command" [showLabel]="true" class="[&_button]:h-11 [&_button]:px-6 [&_button]:text-base max-sm:[&_button]:w-full" />
          <a ivButton size="lg" routerLink="/docs/installation" class="h-11 px-6 text-base max-sm:w-full">Read the installation guide</a>
        </div>
        <a routerLink="/changelog" [fragment]="releaseAnchor" data-testid="release" class="text-muted-foreground hover:text-(--brand) inline-flex min-h-11 items-center text-sm text-pretty sm:min-h-6">New in v{{ release.version }}: {{ release.title }}</a>
        <p class="text-muted-foreground">
          Free and MIT licensed. If it saves you time,
          <a [href]="coffee" target="_blank" rel="noreferrer" data-testid="coffee" class="text-foreground hover:text-(--brand) font-bold underline underline-offset-4">buy me a coffee</a>.
        </p>
      </div>
    </section>
  `,
})
export default class HomePage {
  protected readonly look = inject(PlaygroundLook);
  protected readonly install = `${IVORIE} init`;
  protected readonly clients = CLIENTS;
  protected readonly client = signal(CLIENTS[0]);
  protected readonly cli = IVORIE;
  /** The agent run shown in the black band. */
  protected readonly run = signal(AGENT_RUNS[0]);
  protected readonly templates = TEMPLATES;
  protected readonly template = signal(TEMPLATES[0]);
  protected readonly componentCount = PAGES.filter((p) => p.section === 'component').length;
  protected readonly blockCount = BLOCKS.length;
  protected readonly themeCount = THEME_ORDER.length;
  protected readonly coffee = COFFEE_URL;
  /** The line under the install command: the latest release from CHANGELOG.md, linked to its notes. */
  protected readonly release = CHANGELOG[0];
  protected readonly releaseAnchor = `v${CHANGELOG[0].version.replaceAll('.', '-')}`;
  protected readonly facts = [
    { value: this.componentCount, count: true, label: 'components', link: '/docs/components' },
    { value: this.blockCount, count: true, label: 'blocks', link: '/blocks' },
    { value: this.themeCount, count: true, label: 'themes', link: '/playground' },
    { value: TEMPLATES.length, count: true, label: 'app templates', link: '/docs/templates' },
    { value: 'AA', label: 'WCAG 2.2, axe in every test', link: '/docs/accessibility' },
    { value: 'MIT', label: 'free, the source is yours', link: 'https://github.com/Inlaylab/ivorie/blob/main/LICENSE', external: true },
  ];
  protected readonly releases = CHANGELOG.slice(0, 3).map((r) => ({ ...r, anchor: `v${r.version.replaceAll('.', '-')}` }));
  protected readonly faq = FAQ;
  private readonly codeStage = viewChild.required<ElementRef<HTMLElement>>('codeStage');

  /** "Code beside its result": a demo's real source (from its docs page) and the demo itself. */
  protected readonly codeTabs = [
    { name: 'button', label: 'Button' },
    { name: 'dialog', label: 'Dialog' },
    { name: 'data-table', label: 'Data table' },
  ];
  protected readonly codeTab = signal('button');
  protected readonly codeCommand = computed(() => `${IVORIE} add ${this.codeTab()}`);
  protected readonly example = resource({
    params: () => this.codeTab(),
    loader: async ({ params }) => {
      const [page, demo] = await Promise.all([PAGES.find((p) => p.slug === params)!.load(), DEMOS[params]()]);
      return { source: page.demos[params], demo };
    },
  });

  constructor() {
    // The page starts in the site's own theme.
    this.look.pickTheme('nacre');
    // The example's dialog opens in the overlay container: it gets the look too.
    const overlays = inject(OverlayContainer);
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.look.attach(this.codeStage().nativeElement);
      this.look.attach(overlays.getContainerElement());
      // The header takes the field color only while the hero is under it (64px: the header's height).
      if (typeof IntersectionObserver === 'undefined') return;
      const hero = host.querySelector('section[aria-labelledby="hero-title"]')!;
      const observer = new IntersectionObserver(([e]) => host.closest('.docs-shell')?.classList.toggle('docs-past-field', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' });
      observer.observe(hero);
      destroy.onDestroy(() => {
        observer.disconnect();
        host.closest('.docs-shell')?.classList.remove('docs-past-field');
      });
    });
  }
}
