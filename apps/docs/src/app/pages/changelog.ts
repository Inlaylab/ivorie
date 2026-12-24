import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, afterRenderEffect, computed, inject, signal } from '@angular/core';
import { PageHeader } from '../ui/page-header';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_PROMPT_INPUT_IMPORTS } from '@inlaylab/ivorie/prompt-input';
import { IvReasoning } from '@inlaylab/ivorie/reasoning';
import { IvPlan, type IvPlanStep } from '@inlaylab/ivorie/plan';
import { IvTool } from '@inlaylab/ivorie/tool';
import { IvInput } from '@inlaylab/ivorie/input';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';
import { IvMeter } from '@inlaylab/ivorie/meter';
import { IvSparkline } from '@inlaylab/ivorie/sparkline';
import { IvCalendar } from '@inlaylab/ivorie/calendar';
import { IvSwitch } from '@inlaylab/ivorie/switch';
import { IvGauge } from '@inlaylab/ivorie/gauge';
import { IvDelta } from '@inlaylab/ivorie/delta';
import { IV_CHART_IMPORTS, type IvChartConfig } from '@inlaylab/ivorie/chart';
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table';
import { CHANGELOG, type ChangelogKind } from '../../generated/changelog';
import { IVORIE } from '../../generated/cli';
import { CopyButton } from '../ui/copy-button';
import { THEMES, THEME_INFO, type ThemeName } from '../../generated/looks';
import { PlaygroundLook, previewVars } from '../playground/playground-look';
import { Appearance } from '../shell/appearance';
import { DEFAULT_THEME } from '../shell/appearance-options';
import { TrustedHtmlPipe } from '../ui/trusted-html.pipe';

/** 1.6.0's picture: the same button and switch in four themes. */
const THEMED: ThemeName[] = ['slate', 'clay', 'bento', 'mono'];

type Kind = 'all' | ChangelogKind;

/** Changed comes first on the page: it is what to read before an upgrade. */
const ORDER: ChangelogKind[] = ['changed', 'new', 'improvements', 'fixes'];
const LABELS: Record<ChangelogKind, string> = { changed: 'Changed', new: 'New', improvements: 'Improvements', fixes: 'Fixes' };

/** A note's text, for search: tags out, the entities the renderer writes decoded. */
const plain = (html: string) =>
  html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** Wraps each match in <mark>, in text only: tags and their attributes are never touched. */
function markHtml(html: string, q: string): string {
  if (!q) return html;
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return html
    .split(/(<[^>]+>)/)
    .map((part) => (part.startsWith('<') ? part : part.replace(re, '<mark>$&</mark>')))
    .join('');
}

/** What comes after the latest release. Keep in step with ROADMAP.md. */
const NEXT = [
  { version: '2.1.0', title: 'Try it in one click', status: 'Next: StackBlitz demos, a picker for ivorie add' },
  { version: '2.2.0', title: 'Any language', status: 'After 2.1.0: translated labels, carousel controls' },
  { version: '2.3.0', title: 'Tests and registries', status: 'After 2.2.0: test harnesses, other registries' },
  { version: '3.0.0', title: 'Angular 23', status: 'Starts once Angular 23 is out and the repo has 50 GitHub stars' },
];

/** The changelog: every release from CHANGELOG.md, newest first, with a list of versions on the left. */
@Component({
  selector: 'docs-changelog',
  imports: [PageHeader, RouterLink, DatePipe, TrustedHtmlPipe, IV_BUBBLE_IMPORTS, IvReasoning, IvPlan, IvTool, IV_PROMPT_INPUT_IMPORTS, IvButton, IvInput, IV_SELECT_IMPORTS, CopyButton, IvMeter, IvSparkline, IvCalendar, IvSwitch, IvGauge, IvDelta, IV_CHART_IMPORTS, IV_TABLE_IMPORTS],
  providers: [PlaygroundLook],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="docs-rail px-(--docs-gutter) pt-12 md:pt-16">
      <docs-page-header heading="Changelog" [lead]="lead">
        <!-- A plain link, not the router: the feed is a file next to the pages. -->
        <a actions ivButton variant="outline" href="changelog.xml" class="max-md:h-11 max-md:px-4">RSS feed</a>
      </docs-page-header>

      <div class="mt-12 lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-16">
        <!-- Every version, always in view on wide screens. Narrow screens scroll the list itself. -->
        <nav aria-label="Releases" class="hidden lg:block">
          <ul class="sticky top-[calc(var(--header-height)+1rem)] -ms-3 flex flex-col gap-0.5">
            @for (r of releases; track r.version; let first = $first) {
              <li>
                <a
                  [routerLink]="[]"
                  [fragment]="anchor(r.version)"
                  [attr.aria-current]="active() === r.version ? 'true' : null"
                  class="text-muted-foreground hover:text-foreground hover:bg-muted aria-[current=true]:bg-(--docs-chosen) aria-[current=true]:text-(--docs-on-chosen) flex min-h-8 items-center justify-between gap-2 rounded-(--docs-radius) px-3 text-sm tabular-nums transition-colors duration-(--docs-dur)"
                  >{{ r.version }}
                  @if (first) {
                    <span>Latest</span>
                  }
                </a>
              </li>
            }
          </ul>
        </nav>

        <div class="min-w-0">
          <!-- Kinds, a search and your version: three ways to read only what you need. -->
          <div class="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
            <div role="radiogroup" aria-label="Show" class="docs-seg flex w-fit max-sm:w-full max-sm:justify-between">
              @for (k of kinds; track k.value) {
                <label>
                  <input type="radio" class="sr-only" name="changelog-kind" [value]="k.value" [checked]="kind() === k.value" (change)="kind.set(k.value)" />
                  {{ k.label }}
                </label>
              }
            </div>
            <input ivInput type="search" class="max-md:h-11 md:w-56" placeholder="Search notes" aria-label="Search notes" [value]="query()" (input)="query.set($any($event.target).value)" />
            <iv-select data-testid="since" [(value)]="since" placeholder="I'm on…">
              <iv-select-trigger class="w-full max-md:!h-11 md:w-36" aria-label="The version you use" />
              <iv-select-content class="docs-chrome">
                @for (v of older; track v) {
                  <iv-select-item [value]="v">{{ v }}</iv-select-item>
                }
              </iv-select-content>
            </iv-select>
          </div>

          @if (since(); as from) {
            <!-- Everything since your version, Changed first: an upgrade guide in one card. -->
            <section data-testid="digest" aria-labelledby="digest-title" class="docs-field dark mt-8 rounded-(--docs-radius) p-6 md:p-8">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <h2 id="digest-title" class="docs-section-title">Upgrading from {{ from }}</h2>
                  <p class="text-muted-foreground mt-4">{{ behind() }} {{ behind() === 1 ? 'release' : 'releases' }} since. Read Changed first.</p>
                </div>
                <button ivButton type="button" variant="ghost" size="sm" (click)="since.set(null)">Close</button>
              </div>
              <!-- Changed is open: it is what to act on. The rest folds, with its count, so the card stays short. -->
              @for (g of digest(); track g.kind) {
                <details [attr.data-kind]="g.kind" class="group mt-6" [open]="g.kind === 'changed'">
                  <summary class="text-foreground flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold md:min-h-8 [&::-webkit-details-marker]:hidden">
                    {{ g.label }}
                    <span class="text-muted-foreground font-normal tabular-nums">{{ g.notes.length }}</span>
                    <svg class="text-muted-foreground size-4 transition-transform duration-(--docs-dur) group-open:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                  </summary>
                  <ul class="docs-prose docs-changelog-notes prose dark:prose-invert mt-2 max-w-[70ch]">
                    @for (n of g.notes; track $index) {
                      <li>
                        <span data-testid="digest-version" class="mr-2 font-bold tabular-nums">{{ n.version }}</span>
                        <span [innerHTML]="n.html | trustedHtml"></span>
                      </li>
                    }
                  </ul>
                </details>
              }
              <div class="mt-8 flex flex-col gap-2">
                <p>Installed the package:</p>
                <div data-testid="digest-command" class="docs-pane flex max-w-md items-center gap-3 rounded-(--docs-radius) py-1 pr-1 pl-4 font-mono text-sm">
                  <span class="min-w-0 flex-1 truncate">{{ npmCommand }}</span>
                  <docs-copy-button [text]="npmCommand" [label]="'Copy ' + npmCommand" />
                </div>
                <p class="mt-4">Copied the source: add each part again. This replaces your edits to it.</p>
                <div data-testid="digest-command" class="docs-pane flex max-w-md items-center gap-3 rounded-(--docs-radius) py-1 pr-1 pl-4 font-mono text-sm">
                  <span class="min-w-0 flex-1 truncate">{{ addCommand }}</span>
                  <docs-copy-button [text]="addCommand" [label]="'Copy ' + addCommand" />
                </div>
              </div>
            </section>
          }

          @if (!shown().length) {
            <div data-testid="no-match" class="docs-pane mt-8 flex flex-col items-start gap-4 rounded-(--docs-radius) p-8">
              <p class="text-foreground">No notes match "{{ query() }}".</p>
              <button ivButton type="button" variant="outline" (click)="query.set('')">Clear search</button>
            </div>
          }

          <div data-testid="releases" class="mt-16 flex flex-col gap-20 md:gap-32">
          @for (r of shown(); track r.version) {
            <article [attr.data-version]="r.version">
              <h2 class="group scroll-mt-24" [id]="anchor(r.version)">
                <span class="docs-title block">
                  {{ r.version }}
                  <a
                    data-testid="permalink"
                    [routerLink]="[]"
                    [fragment]="anchor(r.version)"
                    [attr.aria-label]="'Link to ' + r.version"
                    class="text-muted-foreground hover:text-(--brand) opacity-0 transition-opacity duration-(--docs-dur) group-hover:opacity-100 focus-visible:opacity-100"
                    >#</a
                  >
                </span>
              </h2>
              <!-- Not in the heading: a headline has one weight. -->
              <p data-testid="release-title" class="text-foreground mt-2 max-w-[48ch] font-bold text-pretty">{{ r.title }}</p>
              <time class="text-muted-foreground mt-4 block" [attr.datetime]="r.date">{{ r.date | date: 'MMMM d, y' }}</time>
              @if (kind() === 'all' && !query()) {
                  @if (r.version === '2.0.0') {
                    <!-- 2.0.0 leads with agents: one turn built from the new parts, and what else shipped. Inert: a picture. -->
                    <div data-testid="release-visual" class="docs-preview docs-demo theme-nacre mt-8 grid gap-2 rounded-(--docs-radius) p-2 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]" inert>
                      <div class="flex min-w-0 flex-col gap-4 bg-card rounded-md p-5">
                        <iv-bubble align="end"><iv-bubble-content>Why does the build fail only on Windows?</iv-bubble-content></iv-bubble>
                        <iv-reasoning [duration]="6" />
                        <iv-plan [steps]="planSteps" />
                        <iv-tool name="run_command" kind="terminal" status="approval" args="npm test" />
                        <form ivPromptInput>
                          <textarea ivPromptInputTextarea placeholder="Reply to Acme Assistant"></textarea>
                          <iv-prompt-input-toolbar><iv-prompt-input-tools><button ivPromptInputAttach></button></iv-prompt-input-tools><button ivPromptInputSubmit></button></iv-prompt-input-toolbar>
                        </form>
                      </div>
                      <dl class="flex flex-col gap-2">
                        @for (f of chatParts; track f.name) {
                          <div class="min-w-0 bg-card rounded-md px-5 py-4 last:flex-1">
                            <dt class="text-foreground font-mono text-sm break-words">{{ f.name }}</dt>
                            <dd class="text-muted-foreground mt-1">{{ f.text }}</dd>
                          </div>
                        }
                      </dl>
                    </div>
                  }
                  @if (r.version === '1.7.0') {
                    <!-- 1.7.0 is for AI tools: one request, the three MCP calls it takes, and the component that lands. Inert: a picture. -->
                    <div data-testid="release-visual" class="docs-preview docs-demo theme-nacre mt-8 grid gap-2 rounded-(--docs-radius) p-2 text-sm md:grid-cols-[minmax(0,1fr)_auto]" inert>
                      <div class="flex min-w-0 flex-col justify-center gap-5 bg-card rounded-md p-5">
                        <p class="bg-muted text-foreground w-fit max-w-full self-end rounded-2xl rounded-br-sm px-4 py-2">Add a calendar to the booking page</p>
                        <ol class="flex flex-col gap-4">
                          @for (c of mcpCalls; track c.tool) {
                            <li [attr.data-tool]="c.tool" class="flex flex-col gap-0.5">
                              <code class="text-foreground font-mono text-sm break-words">{{ c.tool }}</code>
                              <span class="text-muted-foreground">{{ c.text }}</span>
                            </li>
                          }
                        </ol>
                      </div>
                      <div class="flex items-center justify-center bg-card rounded-md p-5">
                        <iv-calendar class="rounded-lg border" [selected]="releaseDay" [defaultMonth]="releaseDay" />
                      </div>
                      <dl class="grid gap-2 sm:grid-cols-3 md:col-span-2">
                        @for (f of aiFiles; track f.name) {
                          <div class="min-w-0 bg-card rounded-md px-5 py-4">
                            <dt class="text-foreground font-mono text-sm break-words">{{ f.name }}</dt>
                            <dd class="text-muted-foreground mt-1">{{ f.text }}</dd>
                          </div>
                        }
                      </dl>
                    </div>
                  }
                  @if (r.version === '1.6.0') {
                    <!-- Real parts from this release: the same two controls in four themes, then the rich parts. Inert: a picture, not controls. -->
                    <div data-testid="release-visual" class="docs-preview docs-demo theme-nacre mt-8 grid gap-2 rounded-(--docs-radius) p-2 text-sm" inert>
                      <div class="grid grid-cols-2 gap-2 lg:grid-cols-4">
                        @for (t of themed(); track t.name) {
                          <div
                            [attr.data-theme]="t.name"
                            class="docs-preview bg-background text-foreground flex min-w-0 flex-col items-center gap-4 rounded-md px-3 py-6"
                            [class]="'theme-' + t.name + (t.name === siteTheme ? '' : ' docs-other')"
                            [style]="t.vars"
                          >
                            <div class="flex flex-wrap items-center justify-center gap-3">
                              <button ivButton type="button" size="sm">Save</button>
                              <iv-switch [checked]="true" [aria-label]="'Notifications, ' + t.label" />
                            </div>
                            <span class="text-muted-foreground text-sm">{{ t.label }}</span>
                          </div>
                        }
                      </div>
                      <div class="grid gap-2 sm:grid-cols-3">
                        <div class="flex flex-col justify-center bg-card rounded-md p-5">
                          <iv-meter [value]="68" label="Storage" valueText="68 of 100 GB" />
                        </div>
                        <div class="flex items-center justify-center bg-card rounded-md p-5">
                          <iv-gauge class="w-32" [value]="99.2" [min]="95" valueText="99.2%" caption="Uptime" label="Uptime" />
                        </div>
                        <div class="flex flex-col justify-center gap-2 bg-card rounded-md p-5">
                          <span class="text-muted-foreground">Signups</span>
                          <span class="text-foreground flex items-center gap-2 text-2xl font-medium tabular-nums">1,204 <iv-delta [value]="12" /></span>
                          <svg ivSparkline [data]="trend" type="area" class="h-8 w-full"></svg>
                        </div>
                      </div>
                    </div>
                  }
                  @if (r.version === '1.5.0') {
                    <!-- Charts arrived in 1.5.0: three live kinds in the site's colors. Inert: a picture, not controls. -->
                    <div data-testid="release-visual" class="docs-preview docs-demo theme-nacre mt-8 grid gap-2 rounded-(--docs-radius) p-2 text-sm md:grid-cols-3" inert>
                      <div class="min-w-0 bg-card rounded-md p-5">
                        <p class="text-foreground font-medium">Deploys</p>
                        <iv-chart [config]="chartConfig" class="mt-3 h-40 w-full">
                          <svg ivBarChart [data]="chartData">
                            <g ivCartesianGrid [vertical]="false" />
                            <g ivXAxis dataKey="month" [tickLine]="false" [axisLine]="false" [tickMargin]="8" />
                            <g ivBar dataKey="deploys" [radius]="4" />
                          </svg>
                        </iv-chart>
                      </div>
                      <div class="min-w-0 bg-card rounded-md p-5">
                        <p class="text-foreground font-medium">Response time, ms</p>
                        <iv-chart [config]="areaConfig" class="mt-3 h-40 w-full">
                          <svg ivAreaChart [data]="areaData" [margin]="{ left: 12, right: 12 }">
                            <g ivCartesianGrid [vertical]="false" />
                            <g ivXAxis dataKey="month" [tickLine]="false" [axisLine]="false" [tickMargin]="8" />
                            <g ivArea dataKey="ms" curve="natural" [fillOpacity]="0.25" />
                          </svg>
                        </iv-chart>
                      </div>
                      <div class="min-w-0 bg-card rounded-md p-5">
                        <p class="text-foreground font-medium">Traffic</p>
                        <iv-chart [config]="pieConfig" class="mt-3 h-40 w-full">
                          <svg ivPieChart>
                            <g ivPie [data]="pieData" dataKey="visits" nameKey="source" [innerRadius]="36" />
                          </svg>
                          <iv-chart-legend nameKey="source" />
                        </iv-chart>
                      </div>
                    </div>
                  }
                  @if (r.version === '1.4.0') {
                    <!-- Blocks arrived in 1.4.0: the first of each kind, as the CLI names them. -->
                    <div data-testid="release-visual" class="docs-preview docs-demo theme-nacre mt-8 grid gap-2 rounded-(--docs-radius) p-2 text-sm" inert>
                      <iv-table>
                        <thead ivTableHeader>
                          <tr ivTableRow>
                            <th ivTableHead>Block</th>
                            <th ivTableHead>What it is</th>
                            <th ivTableHead class="text-right">Add it</th>
                          </tr>
                        </thead>
                        <tbody ivTableBody>
                          @for (b of blocks; track b.name) {
                            <tr ivTableRow>
                              <td ivTableCell class="font-mono">{{ b.name }}</td>
                              <td ivTableCell>{{ b.text }}</td>
                              <td ivTableCell class="text-muted-foreground text-right font-mono">ivorie add {{ b.name }}</td>
                            </tr>
                          }
                        </tbody>
                      </iv-table>
                    </div>
                  }
              }
              <!-- Changed first, on a pane: what to do before upgrading. Then New, Improvements, Fixes. -->
              <div data-testid="groups" class="mt-8 grid gap-x-16 gap-y-8 sm:grid-cols-2">
                @for (s of r.sections; track s.kind) {
                  <div
                    [attr.data-kind]="s.kind"
                    [class]="
                      s.kind === 'changed'
                        ? 'docs-pane min-w-0 rounded-(--docs-radius) p-6 sm:col-span-2 sm:p-8'
                        : s.items.length > 6
                          ? 'min-w-0 sm:col-span-2'
                          : 'min-w-0'
                    "
                  >
                    <h3 [id]="sectionId(r.version, s.kind)" class="w-fit font-bold">
                      {{ s.kind === 'changed' ? 'Before you upgrade' : s.label }}
                    </h3>
                    <ul
                      class="docs-prose docs-changelog-notes prose dark:prose-invert mt-2"
                      [class]="s.kind === 'changed' || s.items.length > 6 ? 'max-w-none gap-x-16 md:columns-2 *:break-inside-avoid' : ''"
                    >
                      @for (item of s.items; track $index) {
                        <li [innerHTML]="item | trustedHtml"></li>
                      }
                    </ul>
                  </div>
                }
              </div>
            </article>
          }
          </div>
        </div>
      </div>

      <!-- What comes next closes the page, in line with the releases. -->
      <section aria-labelledby="next-title" class="mt-20 md:mt-32 lg:ps-[14rem]">
        <h2 id="next-title" class="docs-section-title">Up next</h2>
        <ul data-testid="next" class="mt-6 flex flex-col gap-6">
          @for (n of next; track n.version) {
            <li [attr.data-version]="n.version">
              <span class="docs-title block">{{ n.version }}</span>
              <span class="mt-2 block">{{ n.title }}. {{ n.status }}.</span>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export default class ChangelogPage {
  protected readonly releases = CHANGELOG;
  protected readonly latest = CHANGELOG[0].version;
  protected readonly lead = `What changed in each release of @inlaylab/ivorie and the ivorie CLI. Both share one version. ${CHANGELOG.length} releases so far, the latest is ${CHANGELOG[0].version}.`;
  protected readonly next = NEXT;
  protected readonly siteTheme = DEFAULT_THEME;
  protected sectionId(version: string, kind: string): string {
    return `${this.anchor(version)}-${kind}`;
  }
  protected anchor(version: string): string {
    return `v${version.replaceAll('.', '-')}`;
  }
  protected readonly kinds: { value: Kind; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'changed', label: 'Changed' },
    { value: 'improvements', label: 'Improvements' },
    { value: 'fixes', label: 'Fixes' },
  ];
  protected readonly kind = signal<Kind>('all');
  protected readonly query = signal('');
  /** The version you use; set, it opens the upgrade digest. */
  protected readonly since = signal<string | null>(null);
  protected readonly older = CHANGELOG.slice(1).map((r) => r.version);
  /** The release in view, for the rail. */
  protected readonly active = signal(CHANGELOG[0].version);
  protected readonly npmCommand = 'npm i @inlaylab/ivorie@latest';
  protected readonly addCommand = `${IVORIE} add button --overwrite`;

  /** Releases with notes of the picked kind that match the search, Changed first; matches marked. */
  protected readonly shown = computed(() => {
    const k = this.kind();
    const q = this.query().trim();
    return this.releases
      .map((r) => ({
        ...r,
        // A title is plain text here: its code marks go.
        title: r.title.replaceAll('`', ''),
        sections: [...r.sections]
          .filter((s) => k === 'all' || s.kind === k)
          .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
          .map((s) => ({ ...s, items: s.items.filter((i) => plain(i).toLowerCase().includes(q.toLowerCase())).map((i) => markHtml(i, q)) }))
          .filter((s) => s.items.length),
      }))
      .filter((r) => r.sections.length);
  });

  protected readonly behind = computed(() => CHANGELOG.findIndex((r) => r.version === this.since()));
  /** Every note since your version, one group per kind, Changed first. */
  protected readonly digest = computed(() => {
    const newer = CHANGELOG.slice(0, Math.max(0, this.behind()));
    return ORDER.map((kind) => ({
      kind,
      label: LABELS[kind],
      notes: newer.flatMap((r) => r.sections.filter((s) => s.kind === kind).flatMap((s) => s.items.map((html) => ({ version: r.version, html })))),
    })).filter((g) => g.notes.length);
  });
  protected readonly planSteps: IvPlanStep[] = [
    { title: 'Read the path helpers', status: 'done' },
    { title: 'Join paths with path.join', status: 'done' },
    { title: 'Run the tests', status: 'running' },
  ];
  protected readonly chatParts = [
    { name: 'ivorie create my-chat', text: 'With --template ai-chat: a whole chat app.' },
    { name: 'reasoning, plan, tool', text: 'What the agent thinks, plans and runs.' },
    { name: 'prompt-input, response', text: 'Attachments, Stop and streamed Markdown.' },
    { name: 'theme-nacre.css', text: 'A new theme: flat panes, ink buttons.' },
  ];
  protected readonly mcpCalls = [
    { tool: 'list_components', text: 'Finds calendar in the list of components and blocks' },
    { tool: 'get_component_docs', text: "Reads its docs with your app's imports and prefix" },
    { tool: 'add_components', text: 'Copies it into your app and returns the install command' },
  ];
  protected readonly aiFiles = [
    { name: 'npx -y ivorie@latest mcp', text: 'The MCP server for your AI tool' },
    { name: 'AGENTS.md', text: 'ivorie init adds the rules for your app' },
    { name: 'llms.txt', text: 'Every docs page as plain Markdown' },
  ];
  /** A fixed day, so the calendar reads the same on the server, the client and in the release image. */
  protected readonly releaseDay = new Date(2026, 11, 4);
  protected readonly areaConfig: IvChartConfig = { ms: { label: 'Response time', color: 'var(--chart-3)' } };
  protected readonly areaData = [
    { month: 'Jun', ms: 240 },
    { month: 'Jul', ms: 226 },
    { month: 'Aug', ms: 231 },
    { month: 'Sep', ms: 205 },
    { month: 'Oct', ms: 192 },
    { month: 'Nov', ms: 182 },
  ];
  protected readonly pieConfig: IvChartConfig = {
    visits: { label: 'Visits' },
    search: { label: 'Search', color: 'var(--chart-1)' },
    direct: { label: 'Direct', color: 'var(--chart-2)' },
    referral: { label: 'Referral', color: 'var(--chart-3)' },
  };
  protected readonly pieData = [
    { source: 'search', visits: 540, fill: 'var(--color-search)' },
    { source: 'direct', visits: 310, fill: 'var(--color-direct)' },
    { source: 'referral', visits: 190, fill: 'var(--color-referral)' },
  ];
  protected readonly trend = [12, 18, 15, 22, 28, 26, 34];
  protected readonly chartConfig: IvChartConfig = { deploys: { label: 'Deploys', color: 'var(--chart-2)' } };
  protected readonly chartData = [
    { month: 'Jun', deploys: 18 },
    { month: 'Jul', deploys: 24 },
    { month: 'Aug', deploys: 21 },
    { month: 'Sep', deploys: 32 },
    { month: 'Oct', deploys: 29 },
    { month: 'Nov', deploys: 38 },
  ];
  protected readonly blocks = [
    { name: 'login-01', text: 'A sign-in card with email and password' },
    { name: 'signup-01', text: 'An account form with validation' },
    { name: 'sidebar-01', text: 'An app shell with a collapsible sidebar' },
    { name: 'dashboard-01', text: 'Stats, a chart and a data table' },
  ];
  private readonly appearance = inject(Appearance);
  protected readonly themed = computed(() =>
    THEMED.map((name) => ({ name, label: THEME_INFO[name].label, vars: previewVars(THEMES[name], this.appearance.dark()) })),
  );

  constructor() {
    const look = inject(PlaygroundLook);
    afterNextRender(() => look.loadThemes(THEMED));
    // The rail follows the release in view. Filters change the articles, so observe again after each render of them.
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterRenderEffect((onCleanup) => {
      this.shown();
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver(
        (entries) => {
          const hit = entries.find((e) => e.isIntersecting);
          const version = hit?.target.getAttribute('data-version');
          if (version) return this.active.set(version);
          // A jump to the top leaves nothing in the band: the first release is still below it.
          if ((host.querySelector('article')?.getBoundingClientRect().top ?? 0) > window.innerHeight * 0.3) this.active.set(this.latest);
        },
        { rootMargin: '-20% 0px -70% 0px' },
      );
      host.querySelectorAll('article[data-version]').forEach((a) => io.observe(a));
      onCleanup(() => io.disconnect());
    });
  }
}
