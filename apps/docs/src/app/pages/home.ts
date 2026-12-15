import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, resource, signal, viewChild } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { OverlayContainer } from '@angular/cdk/overlay';
import { RouterLink } from '@angular/router';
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
import { HomeAgent } from './home-agent';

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

/** The blocks shown on Home, in this order: one of each kind of screen. Not Members: the hero shows it. */
const SCREENS = [
  { name: 'dashboard-02', label: 'Dashboard' },
  { name: 'agent-run-01', label: 'Agent run' },
  { name: 'kanban-01', label: 'Board' },
  { name: 'pricing-01', label: 'Pricing' },
  { name: 'login-04', label: 'Sign in' },
].map((s) => ({ ...s, title: BLOCKS.find((b) => b.name === s.name)!.title }));

@Component({
  selector: 'docs-home',
  imports: [Command, RouterLink, NgComponentOutlet, IvButton, IvSkeleton, TrustedHtmlPipe, CopyButton, HomeAgent, PreviewFrame, TemplateFrame],
  providers: [PlaygroundLook],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <!-- The poster: one headline on the saffron field, and the live product set flush into its right and bottom edges.
         The field is as wide as the screen; its left edge is the header's. -->
    <section aria-labelledby="hero-title" class="docs-field docs-field-top docs-hero">
      <h1 id="hero-title" class="docs-poster">Angular UI<br class="max-sm:hidden" /> your agent<br class="max-sm:hidden" /> can build with.</h1>
      <div class="docs-hero-grid">
        <div class="flex min-w-0 flex-col gap-6 pr-(--docs-gutter) lg:pr-0">
          <p class="max-w-[34rem] text-pretty" data-testid="hero-sub">
            shadcn/ui, ported to signals and zoneless Angular 22. {{ componentCount }} components, {{ blockCount }} blocks and {{ themeCount }} themes. Install the package, or let the CLI copy the source into your app.
          </p>
          <div class="flex flex-col gap-2 sm:max-w-sm">
            <docs-command data-testid="hero-command" class="w-full" [command]="install" />
            <a ivButton size="lg" routerLink="/docs/installation" class="h-11 w-full text-base">Get started</a>
          </div>
        </div>
        <!-- The server renders the finished run; the demo's code loads when the page is idle. -->
        @defer (on immediate; hydrate on idle) {
          <docs-home-agent [look]="look" />
        } @placeholder {
          <div class="min-h-[38rem]" aria-hidden="true"></div>
        }
      </div>
    </section>

    <div class="flex flex-col gap-20 py-20 md:gap-32 md:py-32">
      <!-- The tools as a list of names, the setup for the chosen one under it. -->
      <section aria-labelledby="connect-title" class="docs-rail grid w-full content-start gap-8 px-(--docs-gutter) lg:grid-cols-2 lg:gap-16">
        <div class="flex flex-col items-start gap-4">
          <h2 id="connect-title" class="docs-section-title text-balance">Connect your agent</h2>
          <p class="text-muted-foreground max-w-[34rem] text-pretty">The MCP server lists components, reads their docs and adds them to your app. <code class="font-mono text-sm">ivorie init</code> also writes AGENTS.md.</p>
          <a routerLink="/docs/mcp" class="hover:text-(--brand) inline-flex min-h-11 items-center font-bold underline underline-offset-4">Set up AI tools</a>
        </div>
        <div class="flex min-w-0 flex-col gap-6">
          <div role="radiogroup" aria-label="AI tool" class="docs-names flex-col items-start">
            @for (c of clients; track c.id) {
              <label>
                <input type="radio" class="sr-only" name="home-client" [value]="c.id" [checked]="client().id === c.id" (change)="client.set(c)" />
                {{ c.label }}
              </label>
            }
          </div>
          <div data-testid="client-setup" class="docs-pane min-w-0 rounded-(--docs-radius)">
            <div class="flex items-center justify-between gap-2 py-1 ps-4 pe-1">
              <span class="text-muted-foreground text-sm">{{ client().where }}</span>
              <docs-copy-button [text]="client().code" [label]="'Copy the ' + client().label + ' setup'" />
            </div>
            <pre tabindex="0" class="text-foreground overflow-x-auto px-4 pb-4 font-mono text-sm leading-relaxed">{{ client().code }}</pre>
          </div>
        </div>
      </section>

      <!-- Whole screens, live: the names run as one line of type, the chosen one opens under them, set into the band. -->
      <section aria-labelledby="blocks-title" class="flex flex-col gap-8">
        <div class="docs-rail flex w-full flex-col gap-8 px-(--docs-gutter)">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="flex max-w-3xl flex-col gap-4">
              <h2 id="blocks-title" class="docs-section-title text-balance">Whole screens, ready to add</h2>
              <p class="text-muted-foreground text-pretty">Sign-in, dashboards, tables and agent runs. Each one is a few files you own.</p>
            </div>
            <a ivButton variant="outline" routerLink="/blocks" class="max-sm:h-11 max-sm:w-full">Browse all {{ blockCount }} blocks</a>
          </div>
          <div role="radiogroup" aria-label="Screen" class="docs-names flex-wrap">
            @for (b of screens; track b.name) {
              <label>
                <input type="radio" class="sr-only" name="home-screen" [value]="b.name" [checked]="screen() === b" (change)="screen.set(b)" />
                {{ b.label }}
              </label>
            }
          </div>
        </div>
        <div data-drawing="curves" class="docs-pane docs-ground flex flex-col px-(--docs-gutter) [--docs-ground-top:3.5rem]">
          <div class="mx-auto flex min-h-14 w-full max-w-(--docs-window) flex-wrap items-center justify-between gap-x-6">
            <a [routerLink]="['/blocks', screen().name]" data-testid="open-block" class="hover:text-(--brand) inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">Open {{ screen().title }}</a>
            <span class="text-muted-foreground font-mono text-sm max-sm:hidden">{{ cli }} add {{ screen().name }}</span>
          </div>
          <div class="docs-window h-[40rem] lg:h-[48rem]">
            @defer (on viewport) {
              <!-- One frame per screen: pointing one frame at a new page would add a step to the Back button. -->
              @for (b of [screen()]; track b.name) {
                <docs-preview-frame class="h-full" [path]="'preview/block/' + b.name" [code]="look.code()" [label]="b.title + ' preview'" />
              }
            } @placeholder {
              <div class="h-full" aria-hidden="true"></div>
            }
          </div>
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
        <div data-drawing="pixels" class="docs-pane grid overflow-hidden rounded-(--docs-radius) lg:grid-cols-2">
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
            [class.docs-specimen-wide]="codeTab() === 'data-table'"
            class="docs-stage docs-preview docs-demo docs-ground docs-specimen theme-nacre flex min-h-96 min-w-0 items-center justify-center overflow-x-auto p-4 sm:p-8 *:grid *:w-full *:grid-cols-1 *:justify-items-center"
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
        <div data-testid="template-frame" data-drawing="dots" class="docs-pane docs-ground h-[36rem] pt-8 pe-4 sm:pe-8 lg:h-[48rem]">
          <!-- One frame per template: pointing one frame at a new page would add a step to the Back button. -->
          @for (t of [template()]; track t.name) {
            <docs-template-frame class="h-full" [name]="t.name" [code]="look.code()" [label]="t.title + ', live'" />
          }
        </div>
      </section>
    </div>

    <!-- Close: the second field. One line, the command itself at headline size, one action, and a way to support the work. -->
    <section aria-labelledby="close-title" class="docs-field">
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
  protected readonly screens = SCREENS;
  protected readonly screen = signal(SCREENS[0]);
  protected readonly templates = TEMPLATES;
  protected readonly template = signal(TEMPLATES[0]);
  protected readonly componentCount = PAGES.filter((p) => p.section === 'component').length;
  protected readonly blockCount = BLOCKS.length;
  protected readonly themeCount = THEME_ORDER.length;
  protected readonly coffee = COFFEE_URL;
  /** The line under the install command: the latest release from CHANGELOG.md, linked to its notes. */
  protected readonly release = CHANGELOG[0];
  protected readonly releaseAnchor = `v${CHANGELOG[0].version.replaceAll('.', '-')}`;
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
    afterNextRender(() => {
      this.look.attach(this.codeStage().nativeElement);
      this.look.attach(overlays.getContainerElement());
    });
  }
}
