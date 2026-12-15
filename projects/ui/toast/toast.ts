
import { Component, ChangeDetectionStrategy, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal } from '@angular/core'
import { IconName, IvIcon } from '@inlaylab/ivorie/icon'

import { IvToastService, ToastItem, ToastVariant, ToastAction } from './toast.service'
import { cn } from '@inlaylab/ivorie/core'

// The card is the theme's popover; only an error's icon takes a color, so the message reads the same in every theme.
const ICON_CLASSES: Record<ToastVariant, string> = {
  success: '',
  destructive: 'text-destructive',
  warning: '',
  info: '',
  loading: 'animate-spin motion-reduce:animate-none',
}

/** Which way a toast leaves when swiped: toward its edge of the screen. */
export type ToastSwipe = 'left' | 'right' | 'up' | 'down'

// Sonner's numbers: a drag this far, or this fast (px per ms), closes the toast.
const SWIPE_DISTANCE = 45
const SWIPE_VELOCITY = 0.11

const LEGACY_ICON_MAP: Record<string, IconName> = {
  check_circle: 'circle-check',
  error: 'circle-alert',
  warning: 'triangle-alert',
  info: 'info',
}

const VARIANT_FALLBACK_ICON: Record<ToastVariant, IconName> = {
  success: 'circle-check',
  destructive: 'circle-alert',
  warning: 'triangle-alert',
  info: 'info',
  loading: 'loader-circle',
}

@Component({
  selector: 'iv-toast',
  standalone: true,
  imports: [IvIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      animate.enter="iv-toast-enter"
      animate.leave="iv-leave"
      data-slot="toast"
      [attr.data-variant]="toast().variant"
      [attr.role]="assertive() ? 'alert' : 'status'"
      [attr.aria-live]="assertive() ? 'assertive' : 'polite'"
      [class]="containerClass"
      [style.transition]="dragging() ? 'none' : null"
      [style.translate]="offset()"
      (pointerdown)="dragStart($event)"
      (pointermove)="dragMove($event)"
      (pointerup)="dragEnd($event)"
      (pointercancel)="dragEnd($event)"
      (pointerenter)="hold('pointer', true)"
      (pointerleave)="hold('pointer', false)"
      (focusin)="hold('focus', true)"
      (focusout)="onFocusOut($event)"
    >
      <svg [ivIcon]="resolvedIcon()" [size]="16" [class]="iconClass()"></svg>
      <div class="min-w-0 flex-1">
        <div class="text-sm leading-snug" [innerHTML]="toast().message"></div>
        @if (toast().description; as description) {
          <p data-slot="toast-description" class="mt-0.5 text-xs leading-snug opacity-80">{{ description }}</p>
        }
      </div>
      @if (toast().action; as action) {
        <button type="button" data-slot="toast-action" class="bg-primary text-primary-foreground shrink-0 rounded-sm px-2 py-1 text-xs font-medium hover:opacity-90" (click)="runAction(action)">
          {{ action.label }}
        </button>
      }
      <button
        type="button"
        class="shrink-0 opacity-70 hover:opacity-100 transition-opacity"
        (click)="close.emit()"
        aria-label="Dismiss"
      >
        <svg ivIcon="x" [size]="14"></svg>
      </button>
    </div>
  `,
})
export class IvToast {
  readonly toast = input.required<ToastItem>();
  /** The way a swipe closes it. The container sets it from its position. */
  readonly swipe = input<ToastSwipe>('right');
  readonly close = output<void>();
  /** The toast's height in px, for the container's stack. */
  readonly heightChange = output<number>();

  private readonly service = inject(IvToastService);
  private readonly held = { pointer: false, focus: false, drag: false };
  private drag: { id: number; x: number; y: number; at: number } | null = null;
  protected readonly dragging = signal(false);
  /** How far the drag moved it toward its edge, as a CSS translate; null at rest. */
  protected readonly offset = signal<string | null>(null);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    let alive = true;
    destroy.onDestroy(() => (alive = false));
    afterNextRender(() => {
      if (!alive) return;
      this.heightChange.emit(host.offsetHeight);
      // A resize can be queued while the toast leaves: an output must not emit after destroy.
      const view = host.ownerDocument.defaultView;
      if (!view || typeof view.ResizeObserver === 'undefined') return;
      const observer = new view.ResizeObserver(() => alive && this.heightChange.emit(host.offsetHeight));
      observer.observe(host);
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  /** The timer waits while the pointer or focus is on the toast (WCAG 2.2.1). */
  protected hold(by: 'pointer' | 'focus' | 'drag', on: boolean): void {
    this.held[by] = on;
    if (this.held.pointer || this.held.focus || this.held.drag) this.service.pause(this.toast().id);
    else this.service.resume(this.toast().id);
  }

  protected onFocusOut(event: FocusEvent): void {
    // Focus moving between the action and the close button stays inside.
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.hold('focus', false);
  }

  protected dragStart(event: PointerEvent): void {
    // A press on the action or close button stays a click.
    if (event.button !== 0 || (event.target as Element).closest('button')) return;
    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, at: Date.now() };
    this.dragging.set(true);
    this.hold('drag', true);
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected dragMove(event: PointerEvent): void {
    const d = this.distance(event);
    if (d === null) return;
    const horizontal = this.swipe() === 'left' || this.swipe() === 'right';
    const sign = this.swipe() === 'left' || this.swipe() === 'up' ? -1 : 1;
    this.offset.set(d > 0 ? (horizontal ? `${d * sign}px 0` : `0 ${d * sign}px`) : null);
  }

  protected dragEnd(event: PointerEvent): void {
    const d = this.distance(event);
    if (d === null) return;
    const ms = Math.max(1, Date.now() - this.drag!.at);
    this.drag = null;
    this.dragging.set(false);
    this.hold('drag', false);
    if (event.type === 'pointerup' && d > 0 && (d >= SWIPE_DISTANCE || d / ms > SWIPE_VELOCITY)) this.close.emit();
    else this.offset.set(null);
  }

  /** How far this pointer moved toward the toast's edge, in px (negative: away). Null when it is not our drag. */
  private distance(event: PointerEvent): number | null {
    if (!this.drag || event.pointerId !== this.drag.id) return null;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    return { right: dx, left: -dx, down: dy, up: -dy }[this.swipe()];
  }

  protected runAction(action: ToastAction): void {
    // Close first: if onClick throws, the toast must not stay open for a second click.
    this.close.emit()
    action.onClick()
  }


  // Errors interrupt the screen reader; everything else waits its turn.
  readonly assertive = computed(() => this.toast().variant === 'destructive')

  readonly resolvedIcon = computed(() => {
    const toast = this.toast()
    // Own keys only: a name like "constructor" must not reach the prototype.
    return (toast.icon && Object.hasOwn(LEGACY_ICON_MAP, toast.icon) && LEGACY_ICON_MAP[toast.icon]) || VARIANT_FALLBACK_ICON[toast.variant]
  })

  readonly iconClass = computed(() => cn('shrink-0', ICON_CLASSES[this.toast().variant]))

  // touch-none: the drag moves the toast, not the page. The translate transition snaps it back after a short drag.
  readonly containerClass =
    'cn-toast pointer-events-auto flex w-full touch-none items-center gap-3 border bg-popover p-4 text-popover-foreground shadow-lg transition-[translate] duration-(--iv-duration) ease-(--iv-ease-out) motion-reduce:transition-none'
}
