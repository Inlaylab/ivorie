import { ChangeDetectionStrategy, Component, computed, input, numberAttribute, signal } from '@angular/core'
import { IV_COLLAPSIBLE_IMPORTS } from '@inlaylab/ivorie/collapsible'
import { cn } from '@inlaylab/ivorie/core'
import { IV_HOVER_CARD_IMPORTS } from '@inlaylab/ivorie/hover-card'
import { IvIcon } from '@inlaylab/ivorie/icon'

export interface IvSource {
  title: string
  url: string
  snippet?: string
}

/** Host name without `www.`; the URL itself when it has none. */
const site = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || url
  } catch {
    return url
  }
}

/** The sources of an answer, folded to a count. */
@Component({
  selector: 'iv-sources',
  imports: [...IV_COLLAPSIBLE_IMPORTS, IvIcon],
  host: { 'data-slot': 'sources', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-collapsible [(open)]="open">
      <button ivCollapsibleTrigger class="text-muted-foreground hover:text-foreground flex min-h-6 cursor-pointer items-center gap-1.5">
        <span>{{ sources().length === 1 ? '1 source' : sources().length + ' sources' }}</span>
        <svg ivIcon="chevron-right" class="size-3.5 transition-transform" [class.rotate-90]="open()"></svg>
      </button>
      <iv-collapsible-content>
        <ol class="flex flex-col gap-1.5 pt-2">
          @for (source of sources(); track $index) {
            <li class="flex gap-2">
              <span class="text-muted-foreground tabular-nums">{{ $index + 1 }}.</span>
              <a [href]="source.url" target="_blank" rel="noreferrer" class="min-w-0 truncate underline-offset-4 hover:underline">
                {{ source.title }} <span class="text-muted-foreground">{{ site(source.url) }}</span>
              </a>
            </li>
          }
        </ol>
      </iv-collapsible-content>
    </iv-collapsible>
  `,
})
export class IvSources {
  readonly sources = input.required<readonly IvSource[]>()
  readonly class = input('')

  protected readonly open = signal(false)
  protected readonly site = site
  protected readonly classes = computed(() => cn('cn-sources block text-sm', this.class()))
}

/** A numbered mark in the text. Hover or focus it to see the source; click to open it. */
@Component({
  selector: 'iv-citation',
  imports: [...IV_HOVER_CARD_IMPORTS],
  host: { 'data-slot': 'citation', class: 'inline-block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-hover-card>
      <a
        ivHoverCardTrigger
        [href]="source().url"
        target="_blank"
        rel="noreferrer"
        [class]="classes()"
        [attr.aria-label]="'Source ' + index() + ': ' + source().title"
        >{{ index() }}</a
      >
      <iv-hover-card-content class="flex w-72 flex-col gap-1 text-sm">
        <span class="text-muted-foreground text-xs">{{ site(source().url) }}</span>
        <span class="font-medium">{{ source().title }}</span>
        @if (source().snippet) {
          <span class="text-muted-foreground">{{ source().snippet }}</span>
        }
      </iv-hover-card-content>
    </iv-hover-card>
  `,
})
export class IvCitation {
  readonly source = input.required<IvSource>()
  /** The number shown. */
  readonly index = input.required<number, unknown>({ transform: numberAttribute })
  readonly class = input('')

  protected readonly site = site
  protected readonly classes = computed(() =>
    cn('cn-citation mx-0.5 inline-flex min-w-4 items-center justify-center align-super text-[0.7em] tabular-nums', this.class()),
  )
}

export const IV_SOURCES_IMPORTS = [IvSources, IvCitation] as const
