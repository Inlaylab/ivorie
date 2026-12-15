import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  linkedSignal,
  model,
} from '@angular/core'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

export type IvStepperOrientation = 'horizontal' | 'vertical'
/** `invalid` wins over `active`, `active` over `completed`. */
export type IvStepperState = 'active' | 'completed' | 'invalid' | 'inactive'

/**
 * Steps through a task, one panel at a time. Each step's `completed` and `invalid` come from the app's
 * form, so the stepper never validates anything itself. `linear` keeps the reader from skipping ahead.
 */
@Component({
  selector: 'iv-stepper',
  host: { 'data-slot': 'stepper', '[attr.data-orientation]': 'orientation()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepper {
  /** Index of the open step, from 0. Two-way bindable. */
  readonly activeStep = model(0)
  readonly orientation = input<IvStepperOrientation>('horizontal')
  /** On, a step opens only when every step before it is completed and valid. Going back is always allowed. */
  readonly linear = input(false, { transform: booleanAttribute })
  readonly class = input('')

  readonly items = contentChildren(IvStepperItem, { descendants: true })
  readonly contents = contentChildren(IvStepperContent, { descendants: true })
  /** The step that holds the tab stop: the focused one while the arrows move, else the open one. */
  readonly focused = linkedSignal(() => this.activeStep())

  protected readonly classes = computed(() =>
    cn('flex gap-6 data-[orientation=horizontal]:flex-col', this.class()),
  )

  /** Whether the step at `index` may open now. */
  canOpen(index: number): boolean {
    if (index < 0 || index >= this.items().length) return false
    if (!this.linear() || index <= this.activeStep()) return true
    return this.items().slice(0, index).every((item) => item.done())
  }

  /** Opens the step at `index` if it may open. Returns whether it did. */
  goTo(index: number): boolean {
    if (!this.canOpen(index)) return false
    this.activeStep.set(index)
    return true
  }

  next(): boolean {
    return this.goTo(this.activeStep() + 1)
  }

  prev(): boolean {
    return this.goTo(this.activeStep() - 1)
  }
}

/** Holds the steps' triggers. A list: screen readers say how many steps there are. */
@Component({
  selector: 'iv-stepper-list',
  host: {
    'data-slot': 'stepper-list',
    role: 'list',
    '[attr.data-orientation]': 'stepper.orientation()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepperList {
  protected readonly stepper = inject(IvStepper)
  readonly class = input('')
  protected readonly classes = computed(() =>
    cn('flex gap-2 data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col', this.class()),
  )
}

/** One step. Bind `completed` and `invalid` to the step's form. */
@Component({
  selector: 'iv-stepper-item',
  host: {
    'data-slot': 'stepper-item',
    role: 'listitem',
    '[attr.data-state]': 'state()',
    '[attr.data-orientation]': 'stepper.orientation()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepperItem {
  readonly stepper = inject(IvStepper)
  readonly completed = input(false, { transform: booleanAttribute })
  readonly invalid = input(false, { transform: booleanAttribute })
  readonly class = input('')

  readonly trigger = contentChild(IvStepperTrigger)
  readonly index = computed(() => this.stepper.items().indexOf(this))
  readonly active = computed(() => this.stepper.activeStep() === this.index())
  /** Completed and valid: a linear stepper may go past it. */
  readonly done = computed(() => this.completed() && !this.invalid())
  readonly state = computed<IvStepperState>(() =>
    this.invalid() ? 'invalid' : this.active() ? 'active' : this.completed() ? 'completed' : 'inactive',
  )

  protected readonly classes = computed(() =>
    cn(
      'flex gap-2 data-[orientation=horizontal]:flex-1 data-[orientation=horizontal]:items-center data-[orientation=horizontal]:last:flex-none data-[orientation=vertical]:flex-col',
      this.class(),
    ),
  )
}

/**
 * The button that opens a step. Arrow keys move focus between steps (roving tab stop); Enter or Space
 * opens the focused one. The open step has `aria-current="step"`.
 */
@Directive({
  selector: 'button[ivStepperTrigger]',
  host: {
    'data-slot': 'stepper-trigger',
    type: 'button',
    '[id]': 'id',
    '[attr.aria-current]': 'item.active() ? "step" : null',
    '[attr.aria-controls]': 'contentId()',
    '[attr.aria-disabled]': 'stepper.canOpen(item.index()) ? null : "true"',
    '[attr.data-state]': 'item.state()',
    '[tabIndex]': 'stepper.focused() === item.index() ? 0 : -1',
    '[class]': 'classes()',
    '(click)': 'stepper.goTo(item.index())',
    '(focus)': 'stepper.focused.set(item.index())',
    '(keydown)': 'onKeydown($event)',
  },
})
export class IvStepperTrigger {
  protected readonly stepper = inject(IvStepper)
  protected readonly item = inject(IvStepperItem)
  private readonly el = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement
  readonly class = input('')

  readonly id = inject(IvIdGenerator).next('iv-stepper-trigger')
  protected readonly contentId = computed(() => this.stepper.contents()[this.item.index()]?.id ?? null)
  protected readonly classes = computed(() =>
    cn(
      'cn-stepper-trigger grid grid-cols-[auto_1fr] items-center gap-x-2 text-left outline-none aria-disabled:cursor-not-allowed',
      this.class(),
    ),
  )

  focus(): void {
    this.el.focus()
  }

  protected onKeydown(event: KeyboardEvent): void {
    const vertical = this.stepper.orientation() === 'vertical'
    const items = this.stepper.items()
    const index = this.item.index()
    const target =
      event.key === (vertical ? 'ArrowDown' : 'ArrowRight') ? (index + 1) % items.length
      : event.key === (vertical ? 'ArrowUp' : 'ArrowLeft') ? (index - 1 + items.length) % items.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? items.length - 1
      : -1
    if (target < 0) return
    event.preventDefault()
    items[target].trigger()?.focus()
  }
}

/** Shows the step number, a check once completed, an alert while invalid. */
@Component({
  selector: 'iv-stepper-indicator',
  imports: [IvIcon],
  host: { 'data-slot': 'stepper-indicator', '[attr.data-state]': 'item.state()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (item.state()) {
      @case ('invalid') {
        <svg ivIcon="circle-alert" aria-hidden="true"></svg><span class="sr-only">Invalid:</span>
      }
      @case ('completed') {
        <svg ivIcon="check" aria-hidden="true"></svg><span class="sr-only">Completed:</span>
      }
      @default {
        {{ item.index() + 1 }}
      }
    }
  `,
})
export class IvStepperIndicator {
  protected readonly item = inject(IvStepperItem)
  readonly class = input('')
  protected readonly classes = computed(() =>
    cn('cn-stepper-indicator row-span-2 flex shrink-0 items-center justify-center tabular-nums', this.class()),
  )
}

@Component({
  selector: 'iv-stepper-title',
  host: { 'data-slot': 'stepper-title', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepperTitle {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-stepper-title col-start-2 block last:row-span-2', this.class()))
}

@Component({
  selector: 'iv-stepper-description',
  host: { 'data-slot': 'stepper-description', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepperDescription {
  readonly class = input('')
  protected readonly classes = computed(() => cn('cn-stepper-description col-start-2 block', this.class()))
}

/** The line between two steps. It fills in once the step before it is done. */
@Component({
  selector: 'iv-stepper-separator',
  host: {
    'data-slot': 'stepper-separator',
    'aria-hidden': 'true',
    '[attr.data-completed]': 'item.done()',
    '[attr.data-orientation]': 'item.stepper.orientation()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
})
export class IvStepperSeparator {
  protected readonly item = inject(IvStepperItem)
  readonly class = input('')
  protected readonly classes = computed(() =>
    cn(
      'cn-stepper-separator block shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:min-w-6 data-[orientation=horizontal]:flex-1 data-[orientation=vertical]:min-h-6 data-[orientation=vertical]:w-px',
      this.class(),
    ),
  )
}

/** A step's panel. Only the open step's panel shows; the others stay in the page, so their forms keep state. */
@Component({
  selector: 'iv-stepper-content',
  host: {
    'data-slot': 'stepper-content',
    role: 'region',
    '[id]': 'id',
    '[attr.aria-labelledby]': 'triggerId()',
    '[hidden]': 'stepper.activeStep() !== index()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvStepperContent {
  protected readonly stepper = inject(IvStepper)
  readonly class = input('')

  readonly id = inject(IvIdGenerator).next('iv-stepper-content')
  readonly index = computed(() => this.stepper.contents().indexOf(this))
  protected readonly triggerId = computed(() => this.stepper.items()[this.index()]?.trigger()?.id ?? null)
  protected readonly classes = computed(() => cn('block min-w-0 flex-1 outline-none', this.class()))
}

export const IV_STEPPER_IMPORTS = [
  IvStepper,
  IvStepperList,
  IvStepperItem,
  IvStepperTrigger,
  IvStepperIndicator,
  IvStepperTitle,
  IvStepperDescription,
  IvStepperSeparator,
  IvStepperContent,
] as const
