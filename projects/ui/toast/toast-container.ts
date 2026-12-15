import { DOCUMENT, isPlatformBrowser } from '@angular/common'
import {
  ApplicationRef,
  Component,
  EnvironmentInjector,
  EnvironmentProviders,
  PLATFORM_ID,
  afterNextRender,
  effect,
  Injector,
  computed,
  createComponent,
  signal,
  inject,
  provideEnvironmentInitializer,
  ChangeDetectionStrategy,
  ElementRef,
  input,
  viewChild,
} from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IvToast, ToastSwipe } from './toast'
import { IvToastService } from './toast.service'

export type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'

// On a phone the stack spans the screen; from sm it keeps to its corner or the middle.
const ACROSS: Record<string, string> = {
  left: 'sm:right-auto sm:left-6',
  center: 'sm:right-auto sm:left-1/2 sm:-translate-x-1/2',
  right: 'sm:left-auto sm:right-6',
}

@Component({
  selector: 'iv-toast-container',
  standalone: true,
  imports: [IvToast],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- One grid cell: the toasts lie on each other as a deck, newest in front (--i 0). Hover or focus
         spreads them by their measured heights (--y): up from the bottom, down from the top (--iv-toast-dir). After three, they hide. -->
    <div
      #region
      role="region"
      aria-label="Notifications"
      [class]="regionClass()"
      [style.--iv-toast-dir]="top() ? 1 : -1"
      (focusin)="noteFocus($event)"
    >
      <!-- An error gets a new element: a role that changes on an element already there is not always announced. -->
      @for (toast of toastService.toasts(); track toast.id + (toast.variant === 'destructive' ? ':alert' : ''); let i = $index, n = $count) {
        <iv-toast
          [toast]="toast"
          [style.--i]="n - 1 - i"
          [style.--y]="offsets()[n - 1 - i]"
          [style.z-index]="i + 1"
          [class.invisible]="n - 1 - i > 2"
          [class]="toastClass()"
          [swipe]="swipe()"
          (heightChange)="measure(toast.id, $event)"
          (close)="close(toast.id)"
        />
      }
    </div>
  `,
})
export class IvToastContainer {
  readonly toastService = inject(IvToastService)
  /** Where the stack sits. A top stack grows down. */
  readonly position = input<ToastPosition>('bottom-right')

  protected readonly top = computed(() => this.position().startsWith('top'))
  private readonly across = computed(() => this.position().split('-')[1])
  protected readonly regionClass = computed(() =>
    cn(
      'group/toaster fixed inset-x-4 z-[1100] grid pointer-events-none sm:w-[356px]',
      this.top() ? 'top-4 sm:top-6' : 'bottom-4 sm:bottom-6',
      ACROSS[this.across()],
    ),
  )
  protected readonly toastClass = computed(() =>
    cn(
      'col-start-1 row-start-1 block transition-[translate,scale,opacity] duration-(--iv-duration) ease-(--iv-ease-out) motion-reduce:transition-none translate-y-[calc(var(--i)*14px*var(--iv-toast-dir))] scale-[calc(1-var(--i)*0.05)] group-hover/toaster:translate-y-[calc(var(--y)*1px*var(--iv-toast-dir))] group-hover/toaster:scale-100 group-focus-within/toaster:translate-y-[calc(var(--y)*1px*var(--iv-toast-dir))] group-focus-within/toaster:scale-100',
      this.top() ? 'origin-top self-start' : 'origin-bottom self-end',
    ),
  )
  /** A toast at a side leaves toward that side; one in the middle leaves toward its edge. */
  protected readonly swipe = computed<ToastSwipe>(() => {
    const across = this.across()
    if (across === 'left' || across === 'right') return across
    return this.top() ? 'up' : 'down'
  })

  private readonly region = viewChild.required<ElementRef<HTMLElement>>('region')
  /** Where focus was before it came into the toaster, to give it back when a focused toast closes. */
  private returnFocus: HTMLElement | null = null

  protected noteFocus(event: FocusEvent): void {
    const from = event.relatedTarget as HTMLElement | null
    // Focus from nowhere (a click on plain text) has no place to go back to.
    if (!from || !this.region().nativeElement.contains(from)) this.returnFocus = from
  }

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const injector = inject(Injector)
    // Runs before the list renders. A closing toast that holds focus takes it with it, whoever closed
    // it: after the render, send focus back, unless that element left the page.
    effect(() => {
      this.toastService.toasts()
      if (!host.contains(host.ownerDocument.activeElement)) return
      afterNextRender(
        () => {
          const back = this.returnFocus
          if (host.contains(host.ownerDocument.activeElement) || !back?.isConnected) return
          this.returnFocus = null
          back.focus()
        },
        { injector },
      )
    })
  }

  protected close(id: string): void {
    this.toastService.dismiss(id)
  }
  private readonly heights = signal<Record<string, number>>({})

  /** Per place in the stack (0 is the newest): how far it moves up when the stack spreads. */
  protected readonly offsets = computed(() => {
    const heights = this.heights()
    const newestFirst = [...this.toastService.toasts()].reverse()
    let y = 0
    return newestFirst.map((t) => {
      const at = y
      y += (heights[t.id] ?? 0) + 8
      return at
    })
  })

  protected measure(id: string, height: number): void {
    // Closed toasts drop out, so the map stays as long as the stack.
    const open = new Set(this.toastService.toasts().map((t) => t.id))
    this.heights.update((h) => (h[id] === height ? h : Object.fromEntries([...Object.entries(h).filter(([k]) => open.has(k)), [id, height]])))
  }
}

/**
 * Mounts one `<iv-toast-container>` on the DOCUMENT body in the browser, so apps need no
 * template tag. Does nothing on the server, or when the app already renders a container.
 */
export function provideIvToast(options: { position?: ToastPosition } = {}): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return
    const appRef = inject(ApplicationRef)
    const doc = inject(DOCUMENT)
    const environmentInjector = inject(EnvironmentInjector)
    // After the first render, so a container in the app's own template is found.
    afterNextRender(
      () => {
        if (doc.querySelector('iv-toast-container')) return
        const ref = createComponent(IvToastContainer, { environmentInjector })
        if (options.position) ref.setInput('position', options.position)
        appRef.attachView(ref.hostView)
        doc.body.appendChild(ref.location.nativeElement)
      },
      { injector: environmentInjector },
    )
  })
}
