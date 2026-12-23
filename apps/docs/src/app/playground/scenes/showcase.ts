import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SceneWall, WALL_IMPORTS } from './wall';

/**
 * The Home hero: the main parts of the wall in one fixed grid. The page never scrolls: what runs past the
 * window's foot is cut, and Home fades it out.
 * Same cards and data as the wall; each column is a stack, so nothing moves when one card grows.
 */
@Component({
  selector: 'docs-scene-showcase',
  imports: WALL_IMPORTS,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block p-4' },
  template: `
    <div class="grid gap-4 @[40rem]:grid-cols-2 @[60rem]:grid-cols-4 *:flex *:min-w-0 *:flex-col *:gap-4">
      <div>
        <iv-card>
          <iv-card-header>
            <iv-card-title>Acme Cloud</iv-card-title>
            <iv-card-description>Production, this week.</iv-card-description>
            <iv-card-action>
              <iv-toggle-group type="single" variant="outline" size="sm" [spacing]="0" value="week" aria-label="Period">
                <button ivToggleGroupItem value="day">Day</button>
                <button ivToggleGroupItem value="week">Week</button>
              </iv-toggle-group>
            </iv-card-action>
          </iv-card-header>
          <iv-card-content class="grid grid-cols-2 gap-4">
            @for (s of stats; track s.label) {
              <iv-stat>
                <iv-stat-header><iv-stat-label>{{ s.label }}</iv-stat-label></iv-stat-header>
                <iv-stat-value>{{ s.value }} <iv-delta [value]="s.delta" [invert]="s.invert" /></iv-stat-value>
                <svg ivSparkline [data]="s.trend" type="area" class="w-full"></svg>
              </iv-stat>
            }
          </iv-card-content>
          <iv-card-footer>
            <button ivButton class="w-full" [ivDialogTrigger]="deploy"><svg [ivIcon]="icons().cloudUpload"></svg>Deploy</button>
          </iv-card-footer>
        </iv-card>
        <iv-card>
          <iv-card-header>
            <iv-card-title>Verify it's you</iv-card-title>
            <iv-card-description>Enter the 6-digit code we sent to your phone.</iv-card-description>
          </iv-card-header>
          <iv-card-content class="flex justify-center">
            <iv-input-otp maxLength="6" aria-label="One-time code">
              <iv-input-otp-group>
                <iv-input-otp-slot index="0" />
                <iv-input-otp-slot index="1" />
                <iv-input-otp-slot index="2" />
              </iv-input-otp-group>
              <iv-input-otp-separator />
              <iv-input-otp-group>
                <iv-input-otp-slot index="3" />
                <iv-input-otp-slot index="4" />
                <iv-input-otp-slot index="5" />
              </iv-input-otp-group>
            </iv-input-otp>
          </iv-card-content>
        </iv-card>
      </div>

      <div>
        <iv-card>
          <iv-card-header>
            <iv-card-title>Visitors</iv-card-title>
            <iv-card-description>Desktop and mobile, last 6 months.</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <iv-chart [config]="visitorsConfig" class="aspect-auto h-40 w-full">
              <svg ivAreaChart [data]="visitors" [margin]="{ left: 12, right: 12 }" aria-label="Visitors per month, desktop and mobile">
                <g ivCartesianGrid [vertical]="false" />
                <g ivXAxis dataKey="month" [tickLine]="false" [axisLine]="false" [tickMargin]="8" />
                <defs>
                  <linearGradient id="showcase-fill-desktop" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stop-color="var(--color-desktop)" stop-opacity="0.8" />
                    <stop offset="95%" stop-color="var(--color-desktop)" stop-opacity="0.1" />
                  </linearGradient>
                  <linearGradient id="showcase-fill-mobile" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stop-color="var(--color-mobile)" stop-opacity="0.8" />
                    <stop offset="95%" stop-color="var(--color-mobile)" stop-opacity="0.1" />
                  </linearGradient>
                </defs>
                <g ivArea dataKey="mobile" curve="natural" [fillOpacity]="0.4" fill="url(#showcase-fill-mobile)" stackId="a" />
                <g ivArea dataKey="desktop" curve="natural" [fillOpacity]="0.4" fill="url(#showcase-fill-desktop)" stackId="a" />
              </svg>
              <iv-chart-tooltip [cursor]="false" />
            </iv-chart>
          </iv-card-content>
        </iv-card>
        <iv-command class="bg-card rounded-xl border shadow-sm">
          <iv-command-input placeholder="Type a command or search..." />
          <iv-command-list>
            <iv-command-empty>No results found.</iv-command-empty>
            <iv-command-group heading="Suggestions">
              <iv-command-item><svg [ivIcon]="icons().clock"></svg>Schedule a deploy</iv-command-item>
              <iv-command-item><svg [ivIcon]="icons().mail"></svg>Invite by email</iv-command-item>
              <iv-command-item><svg [ivIcon]="icons().folderPlus"></svg>New project</iv-command-item>
            </iv-command-group>
            <iv-command-separator />
            <iv-command-group heading="Settings">
              <iv-command-item><svg [ivIcon]="icons().users"></svg>Profile<iv-command-shortcut>⌘P</iv-command-shortcut></iv-command-item>
              <iv-command-item><svg [ivIcon]="icons().settings"></svg>Settings<iv-command-shortcut>⌘S</iv-command-shortcut></iv-command-item>
            </iv-command-group>
          </iv-command-list>
        </iv-command>
      </div>

      <div>
        <iv-card>
          <iv-card-content class="flex flex-col gap-4">
            <iv-bubble align="end"><iv-bubble-content>Why does the build fail only on Windows?</iv-bubble-content></iv-bubble>
            <iv-plan [steps]="planSteps" />
            <iv-tool name="run_command" kind="terminal" status="approval" args="npm test" />
            <form ivPromptInput (submit)="$event.preventDefault()">
              <textarea ivPromptInputTextarea placeholder="Reply to Acme Assistant" aria-label="Reply to Acme Assistant"></textarea>
              <iv-prompt-input-toolbar>
                <iv-prompt-input-tools><button ivPromptInputAttach></button></iv-prompt-input-tools>
                <button ivPromptInputSubmit></button>
              </iv-prompt-input-toolbar>
            </form>
          </iv-card-content>
        </iv-card>
        <iv-card>
          <iv-card-content class="flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
              <button ivButton size="sm">Button</button>
              <button ivButton size="sm" variant="secondary">Secondary</button>
              <button ivButton size="sm" variant="outline">Outline</button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <iv-badge>Badge</iv-badge>
              <iv-badge variant="outline">Outline</iv-badge>
              <span class="flex-1"></span>
              <iv-checkbox [checked]="true" aria-label="Done" />
              <iv-switch [checked]="true" aria-label="On" />
            </div>
            <iv-slider aria-label="Limit" [value]="[limit()]" (valueChange)="limit.set($event[0])" [min]="0" [max]="500" [step]="10" />
          </iv-card-content>
        </iv-card>
      </div>

      <div>
        <iv-card>
          <iv-card-header>
            <iv-card-title>Members</iv-card-title>
            <iv-card-description>{{ members.length }} people in Acme.</iv-card-description>
          </iv-card-header>
          <iv-card-content>
            <iv-table>
              <thead class="sr-only">
                <tr>
                  <th scope="col">Member</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody ivTableBody>
                @for (m of rows(); track m.email) {
                  <tr ivTableRow>
                    <td ivTableCell class="pl-0">
                      <span class="flex items-center gap-2">
                        <iv-avatar size="sm" class="shrink-0"><iv-avatar-fallback>{{ m.initials }}</iv-avatar-fallback></iv-avatar>
                        <span class="truncate font-medium">{{ m.name }}</span>
                      </span>
                    </td>
                    <td ivTableCell class="pr-0 text-right">
                      <iv-badge [variant]="m.status === 'Suspended' ? 'destructive' : m.status === 'Invited' ? 'outline' : 'secondary'">{{ m.status }}</iv-badge>
                    </td>
                  </tr>
                }
              </tbody>
            </iv-table>
          </iv-card-content>
        </iv-card>
        <iv-card>
          <iv-card-content class="flex justify-center">
            <iv-calendar [(selected)]="date" aria-label="Maintenance day" />
          </iv-card-content>
        </iv-card>
      </div>
    </div>

    <ng-template #deploy>
      <iv-dialog-header>
        <iv-dialog-title>Deploy to production</iv-dialog-title>
        <iv-dialog-description>main at 4f2a91c. About 2 minutes.</iv-dialog-description>
      </iv-dialog-header>
      <label class="flex items-center gap-2 text-sm"><iv-checkbox [checked]="true" /> Run the smoke tests first</label>
      <iv-dialog-footer>
        <button ivButton variant="outline" ivDialogClose>Cancel</button>
        <button ivButton ivDialogClose><svg [ivIcon]="icons().cloudUpload"></svg>Deploy</button>
      </iv-dialog-footer>
    </ng-template>
  `,
})
export class SceneShowcase extends SceneWall {}
