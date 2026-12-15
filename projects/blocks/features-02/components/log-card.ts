import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group'
import { log } from '../data'

/** The log tail, filtered by level. */
@Component({
  selector: 'app-features-02-log',
  imports: [IV_CARD_IMPORTS, IV_TOGGLE_GROUP_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card class="h-full">
      <iv-card-header>
        <iv-card-title><h3>Logs you can filter</h3></iv-card-title>
        <iv-card-description>Every request and every line your code prints, kept for 30 days.</iv-card-description>
      </iv-card-header>
      <iv-card-content class="flex flex-col gap-3">
        <iv-toggle-group [deselectable]="false" variant="outline" aria-label="Log level" [value]="level()" (valueChange)="pick($event)">
          <button ivToggleGroupItem value="all" class="h-11">All</button>
          <button ivToggleGroupItem value="warn" class="h-11">Warnings</button>
          <button ivToggleGroupItem value="error" class="h-11">Errors</button>
        </iv-toggle-group>
        <ul data-testid="log" class="bg-muted flex min-h-56 flex-col gap-2 rounded-lg p-3 font-mono text-xs" aria-live="polite">
          @for (l of shown(); track l.time) {
            <li class="flex flex-wrap gap-x-3">
              <span class="text-muted-foreground tabular-nums">{{ l.time }}</span>
              <span class="w-10" [class]="l.level === 'error' ? 'text-destructive font-semibold' : 'text-muted-foreground'">{{ l.level }}</span>
              <span class="min-w-0 basis-48 grow wrap-anywhere">{{ l.text }}</span>
            </li>
          }
        </ul>
      </iv-card-content>
    </iv-card>
  `,
})
export class LogCard {
  protected readonly level = signal('all')
  protected readonly shown = computed(() => log.filter((l) => this.level() === 'all' || l.level === this.level()))

  protected pick(value: unknown): void {
    this.level.set(typeof value === 'string' && value ? value : 'all')
  }
}
