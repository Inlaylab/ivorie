// A multi-step questionnaire on a native form, ported from shadcn's headless Questionnaire (MIT,
// packages/react/src/questionnaire). Answers are read with FormData; each question is a fieldset.
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  OnInit,
  InputSignal,
  Signal,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  viewChild,
  output,
  signal,
} from '@angular/core'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/** Keys that pick a choice: A–Z, or 1–9. */
export type QuestionnaireShortcuts = 'letters' | 'numbers'

/** Unanswered, answered, or skipped on purpose (optional questions only). */
export type QuestionnaireItemStatus = 'unanswered' | 'answered' | 'skipped'

interface Answer {
  id: string
  el: HTMLInputElement
  kind: 'choice' | 'input'
  /** Picked or filled on first render: restored on form reset. */
  initial: boolean
  disabled: Signal<boolean>
}

const shortcutKeys = (mode: QuestionnaireShortcuts | null) =>
  mode === 'letters'
    ? Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))
    : mode === 'numbers'
      ? Array.from({ length: 9 }, (_, i) => String(i + 1))
      : []

const TEXT_FREE_INPUTS = ['button', 'checkbox', 'radio', 'reset', 'submit']
const isTextEntry = (el: Element) =>
  el.tagName === 'TEXTAREA' ||
  el.tagName === 'SELECT' ||
  (el.tagName === 'INPUT' && !TEXT_FREE_INPUTS.includes((el as HTMLInputElement).type)) ||
  (el as HTMLElement).isContentEditable === true
const isRadio = (el: Element) => el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'radio'
const isFilled = (a: Answer) => (a.kind === 'choice' ? a.el.checked : a.el.hasAttribute('name') && a.el.value.trim() !== '')

/**
 * The form. Shows one question at a time and moves on with Next, Enter or the arrow keys. Submit checks
 * every question and returns to the first one that still needs an answer. Listen to `(submitted)`, not
 * `(submit)`: it fires only when every question is answered or skipped.
 */
@Component({
  selector: 'form[ivQuestionnaire]',
  exportAs: 'ivQuestionnaire',
  host: {
    'data-slot': 'questionnaire',
    novalidate: '',
    '[attr.data-shortcuts]': 'shortcuts()',
    '[class]': 'classes()',
    '(keydown)': 'onKeydown($event)',
    '(submit)': 'onSubmit($event)',
    '(reset)': 'onReset()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvQuestionnaire {
  /** The `name` of the question on screen. The first question when unset. */
  readonly item = model<string | null>(null)
  /** Keys that pick a choice. Off by default. */
  readonly shortcuts = input<QuestionnaireShortcuts | null>(null)
  /** The form was submitted with every question answered or skipped. */
  readonly submitted = output<SubmitEvent>()
  readonly class = input('')

  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef).nativeElement
  private readonly injector = inject(Injector)
  // shortcut: questions keep the order they were created in, which is DOM order unless a list is reordered.
  private readonly registered = signal<IvQuestionnaireItem[]>([])
  private readonly items = computed(() => this.registered().filter((i) => !i.disabled()))

  /** @internal The question on screen. */
  readonly active = computed(() => {
    const items = this.items()
    return items.find((i) => i.name() === this.item()) ?? items[0] ?? null
  })
  private readonly index = computed(() => this.items().indexOf(this.active()!))
  readonly total = computed(() => this.items().length)
  /** 1-based number of the question on screen; 0 when there is none. */
  readonly current = computed(() => this.index() + 1)
  readonly first = computed(() => this.index() === 0)
  readonly last = computed(() => this.total() > 0 && this.index() === this.total() - 1)

  protected readonly classes = computed(() => cn('cn-questionnaire flex w-full min-w-0 flex-col', this.class()))

  /** @internal */
  register(item: IvQuestionnaireItem): () => void {
    this.registered.update((list) => [...list, item])
    return () => this.registered.update((list) => list.filter((i) => i !== item))
  }

  private go(item: IvQuestionnaireItem | undefined, focus: 'item' | 'invalid' = 'item'): void {
    if (!item || item === this.active()) return
    this.item.set(item.name())
    // The fieldset is hidden until the next render.
    afterNextRender(() => (focus === 'invalid' ? item.focusInvalid() : item.focus()), { injector: this.injector })
  }

  goPrevious(): void {
    this.go(this.items()[this.index() - 1])
  }

  /** Moves on once the question on screen is answered; otherwise shows its error. */
  goNext(): void {
    const item = this.active()
    if (!item || this.last()) return
    if (!item.validate()) return item.focusInvalid()
    this.go(this.items()[this.index() + 1])
  }

  /** Skips the question on screen if it is optional, then moves on or submits. */
  skip(): void {
    const item = this.active()
    if (!item || item.required()) return
    item.skip()
    if (!this.last()) return this.go(this.items()[this.index() + 1])
    // Submit once the skipped answers have dropped their names.
    afterNextRender(() => this.form.requestSubmit(), { injector: this.injector })
  }

  private confirm(): void {
    const item = this.active()
    if (!item) return
    if (!item.validate()) return item.focusInvalid()
    if (this.last()) this.form.requestSubmit()
    else this.go(this.items()[this.index() + 1])
  }

  protected onSubmit(event: SubmitEvent): void {
    const invalid = this.items().find((i) => !i.validate())
    if (!invalid) return this.submitted.emit(event)
    event.preventDefault()
    if (invalid === this.active()) invalid.focusInvalid()
    else this.go(invalid, 'invalid')
  }

  protected onReset(): void {
    for (const item of this.registered()) item.reset()
    this.go(this.items()[0])
  }

  protected onKeydown(event: KeyboardEvent): void {
    const item = this.active()
    const target = event.target as Element
    if (event.defaultPrevented || event.isComposing || !item) return
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault()
      if (!event.repeat) this.confirm()
      return
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && item.moveFocus(target, event.key === 'ArrowDown' ? 1 : -1)) {
      event.preventDefault()
      return
    }
    // In a text field the arrows move the caret; in a radio group they move the choice.
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !isTextEntry(target) && !isRadio(target)) {
      event.preventDefault()
      if (event.repeat) return
      if (event.key === 'ArrowLeft') this.goPrevious()
      else if (item.status() !== 'unanswered') this.goNext()
      return
    }
    if (event.key === 'Enter') {
      const answer = item.answerFor(target)
      if (!answer) return
      event.preventDefault()
      if (!event.repeat && isFilled(answer)) this.confirm()
      return
    }
    const mode = this.shortcuts()
    if (!mode || isTextEntry(target)) return
    const answer = item.answerByShortcut(mode === 'letters' ? event.key.toUpperCase() : event.key)
    if (!answer) return
    event.preventDefault()
    if (event.repeat) return
    answer.el.focus()
    if (answer.kind === 'choice') answer.el.click()
  }
}

/** "Question 2 of 5", announced as it changes. Give it content to word it differently. */
@Component({
  selector: 'iv-questionnaire-progress',
  host: {
    'data-slot': 'questionnaire-progress',
    role: 'progressbar',
    'aria-label': 'Questionnaire progress',
    'aria-live': 'polite',
    '[attr.aria-valuemin]': 'root.total() ? 1 : null',
    '[attr.aria-valuemax]': 'root.total() || null',
    '[attr.aria-valuenow]': 'root.total() ? root.current() : null',
    '[attr.aria-valuetext]': 'label()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>{{ label() }}</ng-content>`,
})
export class IvQuestionnaireProgress {
  readonly class = input('')

  protected readonly root = inject(IvQuestionnaire)
  protected readonly label = computed(() => (this.root.total() ? `Question ${this.root.current()} of ${this.root.total()}` : null))
  protected readonly classes = computed(() =>
    cn('cn-questionnaire-progress min-h-[1lh] w-fit min-w-[14ch] font-medium text-muted-foreground tabular-nums', this.class()),
  )
}

/** One question. Its answer joins the form data under `name`. */
@Component({
  selector: 'fieldset[ivQuestionnaireItem]',
  host: {
    'data-slot': 'questionnaire-item',
    tabindex: '-1',
    '[disabled]': 'disabled()',
    '[hidden]': '!active()',
    '[attr.inert]': 'active() ? null : ""',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'invalidState() || null',
    '[attr.aria-keyshortcuts]': 'keyShortcuts()',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.data-status]': 'status()',
    '[attr.data-invalid]': 'invalidState() ? "" : null',
    '[attr.data-required]': 'required() ? "" : null',
    '[attr.data-multiple]': 'multiple() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvQuestionnaireItem {
  readonly name = input.required<string>()
  /** Must be answered: Skip hides, and Next waits for an answer. */
  readonly required = input(false, { transform: booleanAttribute })
  /** Checkboxes instead of radios. */
  readonly multiple = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  /** Marks the answer wrong from outside, such as after a server check. */
  readonly invalid = input(false, { transform: booleanAttribute })
  readonly class = input('')

  private readonly root = inject(IvQuestionnaire)
  private readonly el = inject<ElementRef<HTMLFieldSetElement>>(ElementRef).nativeElement
  private readonly answers = signal<Answer[]>([])
  private readonly selected = signal<string[]>([])
  private readonly skipped = signal(false)
  private readonly attempted = signal(false)
  /** @internal */
  readonly descriptionIds = signal<string[]>([])
  /** @internal */
  readonly errorIds = signal<string[]>([])

  private readonly enabled = computed(() => this.answers().filter((a) => !a.disabled()))
  readonly active = computed(() => this.root.active() === this)
  readonly status = computed<QuestionnaireItemStatus>(() =>
    this.skipped() ? 'skipped' : this.enabled().some((a) => this.selected().includes(a.id)) ? 'answered' : 'unanswered',
  )
  private readonly skippedOnPurpose = computed(() => this.status() === 'skipped' && !this.required())
  private readonly valid = computed(
    () => this.disabled() || this.skippedOnPurpose() || (!this.invalid() && this.status() === 'answered'),
  )
  /** @internal */
  readonly invalidState = computed(
    () => !this.disabled() && !this.skippedOnPurpose() && (this.invalid() || (this.attempted() && !this.valid())),
  )
  /** @internal A typed answer makes the choices optional. */
  readonly hasInput = computed(() => this.enabled().some((a) => a.kind === 'input'))
  private readonly shortcuts = computed(() => {
    const keys = shortcutKeys(this.root.shortcuts())
    return new Map(this.enabled().filter((a) => a.kind === 'choice').slice(0, keys.length).map((a, i) => [a.id, keys[i]]))
  })

  protected readonly describedBy = computed(
    () => [...this.descriptionIds(), ...(this.invalidState() ? this.errorIds() : [])].join(' ') || null,
  )
  protected readonly keyShortcuts = computed(() => {
    if (!this.active()) return null
    return [
      'Meta+Enter Control+Enter',
      this.enabled().length && 'ArrowUp ArrowDown',
      !this.root.first() && 'ArrowLeft',
      !this.root.last() && this.status() !== 'unanswered' && 'ArrowRight',
    ]
      .filter(Boolean)
      .join(' ')
  })
  protected readonly classes = computed(() => cn('cn-questionnaire-item min-w-0 border-0 p-0 outline-none', this.class()))

  constructor() {
    inject(DestroyRef).onDestroy(this.root.register(this))
  }

  /** @internal */
  register(answer: Answer): () => void {
    this.answers.update((list) => [...list, answer])
    if (answer.initial) this.selected.update((ids) => (this.multiple() ? [...ids, answer.id] : ids.length ? ids : [answer.id]))
    return () => {
      this.answers.update((list) => list.filter((a) => a !== answer))
      this.selected.update((ids) => ids.filter((id) => id !== answer.id))
    }
  }

  /** @internal */
  isSelected(id: string): boolean {
    return this.selected().includes(id)
  }

  /** @internal */
  shortcutFor(id: string): string | null {
    return this.shortcuts().get(id) ?? null
  }

  /** @internal The reader picked or cleared an answer. */
  select(id: string, on: boolean): void {
    this.skipped.set(false)
    this.selected.update((ids) => (!on ? ids.filter((i) => i !== id) : !this.multiple() ? [id] : ids.includes(id) ? ids : [...ids, id]))
  }

  /** @internal Shows the error if the question still needs an answer. */
  validate(): boolean {
    this.attempted.set(true)
    return this.valid()
  }

  /** @internal */
  focus(): void {
    this.el.focus()
  }

  /** @internal Focuses the answer to fix: the filled one, else the first. */
  focusInvalid(): void {
    const filled = this.el.querySelector<HTMLElement>('input[data-filled][name]:not(:disabled)')
    const first = this.el.querySelector<HTMLElement>('input:not([type=hidden]):not(:disabled), textarea:not(:disabled)')
    ;(filled ?? first ?? this.el).focus()
  }

  /** @internal */
  reset(): void {
    this.attempted.set(false)
    this.skipped.set(false)
    const initial = this.answers().filter((a) => a.initial).map((a) => a.id)
    this.selected.set(this.multiple() ? initial : initial.slice(0, 1))
  }

  /** @internal */
  skip(): void {
    if (this.required()) return
    this.selected.set([])
    this.skipped.set(true)
  }

  /** @internal */
  answerFor(el: Element): Answer | null {
    return this.enabled().find((a) => a.el === el) ?? null
  }

  /** @internal */
  answerByShortcut(key: string): Answer | null {
    const id = [...this.shortcuts()].find(([, k]) => k === key)?.[0]
    return this.enabled().find((a) => a.id === id) ?? null
  }

  /** @internal ArrowUp and ArrowDown move between answers; on a radio group the browser does it. */
  moveFocus(from: Element, step: 1 | -1): boolean {
    const answers = this.enabled()
    const index = answers.findIndex((a) => a.el === from)
    const current = answers[index]
    const emptyText = current?.kind === 'input' && current.el.value.trim() === ''
    if (!answers.length || (isTextEntry(from) && !emptyText) || (index < 0 && from !== this.el)) return false
    const next =
      index < 0
        ? (answers.find(isFilled) ?? (step === 1 ? answers[0] : answers[answers.length - 1]))
        : answers[(index + step + answers.length) % answers.length]
    if (!next || next.el === from || (index >= 0 && isRadio(from) && isRadio(next.el))) return false
    next.el.focus()
    if (isRadio(next.el)) next.el.click()
    return true
  }
}

/** The question. A legend, so it names the fieldset. */
@Directive({
  selector: 'legend[ivQuestionnaireTitle]',
  host: { 'data-slot': 'questionnaire-title', '[class]': 'classes()' },
})
export class IvQuestionnaireTitle {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-questionnaire-title cn-font-heading text-pretty', this.class()))
}

/** Help under the question, read out with it. */
@Directive({
  selector: 'p[ivQuestionnaireDescription]',
  host: { 'data-slot': 'questionnaire-description', '[id]': 'id', '[class]': 'classes()' },
})
export class IvQuestionnaireDescription {
  readonly class = input('')

  protected readonly id = inject(IvIdGenerator).next('iv-questionnaire-description')
  protected readonly classes = computed(() => cn('cn-questionnaire-description text-pretty text-muted-foreground', this.class()))

  constructor() {
    const item = inject(IvQuestionnaireItem)
    item.descriptionIds.update((ids) => [...ids, this.id])
    inject(DestroyRef).onDestroy(() => item.descriptionIds.update((ids) => ids.filter((id) => id !== this.id)))
  }
}

/** Holds the choices and a typed answer. */
@Component({
  selector: 'iv-questionnaire-choices',
  host: {
    'data-slot': 'questionnaire-choices',
    '[attr.data-shortcuts]': 'root.shortcuts()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvQuestionnaireChoices {
  readonly class = input('')

  protected readonly root = inject(IvQuestionnaire)
  protected readonly classes = computed(() => cn('cn-questionnaire-choices group/questionnaire-choices grid min-w-0', this.class()))
}

/** One answer: a radio, or a checkbox when the question is `multiple`. Its content is the label. */
@Component({
  selector: 'label[ivQuestionnaireChoice]',
  imports: [IvIcon],
  host: {
    'data-slot': 'questionnaire-choice',
    '[attr.data-checked]': 'checked() ? "" : null',
    '[attr.data-unchecked]': 'checked() ? null : ""',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'item.invalidState() ? "" : null',
    '[attr.data-type]': 'type()',
    '[attr.data-shortcut]': 'shortcut()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      #box
      data-slot="questionnaire-choice-input"
      class="cn-questionnaire-choice-input absolute inset-0 z-10 size-full cursor-pointer opacity-0"
      [id]="id"
      [type]="type()"
      [attr.name]="item.status() === 'skipped' ? null : item.name()"
      [value]="value()"
      [checked]="checked()"
      [disabled]="isDisabled()"
      [required]="item.required() && !item.multiple() && !item.hasInput()"
      [attr.aria-invalid]="item.invalidState() || null"
      [attr.aria-keyshortcuts]="keys()"
      (change)="item.select(id, box.checked)"
    />
    <span
      aria-hidden="true"
      data-slot="questionnaire-choice-indicator"
      class="cn-questionnaire-choice-indicator pointer-events-none relative flex shrink-0 items-center justify-center border group-data-[type=radio]/questionnaire-choice:rounded-full"
    >
      <span
        data-slot="questionnaire-choice-indicator-dot"
        class="cn-questionnaire-choice-indicator-dot hidden rounded-full group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
      ></span>
      <svg
        ivIcon="check"
        data-slot="questionnaire-choice-indicator-check"
        class="cn-questionnaire-choice-indicator-check hidden group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
      ></svg>
    </span>
    <span
      data-slot="questionnaire-choice-label"
      class="cn-questionnaire-choice-label cn-questionnaire-choice-content flex min-w-0 flex-1 flex-col leading-snug"
      ><ng-content
    /></span>
    <span
      aria-hidden="true"
      data-slot="questionnaire-choice-shortcut"
      class="cn-questionnaire-choice-shortcut cn-questionnaire-shortcut pointer-events-none ms-auto hidden shrink-0 group-data-[shortcut]/questionnaire-choice:inline-flex"
      [hidden]="!shortcut()"
      >{{ shortcut() }}</span
    >
  `,
})
export class IvQuestionnaireChoice implements OnInit {
  /** The value sent with the form. */
  readonly value = input.required<string>()
  readonly disabled = input(false, { transform: booleanAttribute })
  /** Picked on first render, and again after a form reset. */
  readonly defaultChecked = input(false, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly item = inject(IvQuestionnaireItem)
  protected readonly id = inject(IvIdGenerator).next('iv-questionnaire-choice')
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('box')
  private readonly destroyRef = inject(DestroyRef)
  protected readonly isDisabled = computed(() => this.item.disabled() || this.disabled())
  protected readonly checked = computed(() => this.item.isSelected(this.id))
  protected readonly type = computed(() => (this.item.multiple() ? 'checkbox' : 'radio'))
  protected readonly shortcut = computed(() => this.item.shortcutFor(this.id))
  protected readonly keys = computed(
    () => [this.shortcut(), !this.isDisabled() && this.checked() && 'Enter'].filter(Boolean).join(' ') || null,
  )
  protected readonly classes = computed(() =>
    cn(
      'cn-questionnaire-choice group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start text-start transition-colors outline-none select-none',
      'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
      this.class(),
    ),
  )

  // Inputs are bound by now, and this still runs on the server.
  ngOnInit(): void {
    const input = this.input
    const unregister = this.item.register({
      id: this.id,
      get el() {
        return input().nativeElement
      },
      kind: 'choice',
      initial: this.defaultChecked(),
      disabled: this.isDisabled,
    })
    this.destroyRef.onDestroy(unregister)
  }
}

/** Detail under a choice's label. */
@Component({
  selector: 'iv-questionnaire-choice-description',
  host: { 'data-slot': 'questionnaire-choice-description', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvQuestionnaireChoiceDescription {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-questionnaire-choice-description', this.class()))
}

/** A typed answer. Once filled it is the answer, sent under the question's name. */
@Directive({
  selector: 'input[ivQuestionnaireInput]',
  host: {
    'data-slot': 'questionnaire-input',
    '[id]': 'id',
    '[attr.name]': 'selected() ? item.name() : null',
    // Outside the form until filled, so an empty field neither validates nor submits.
    '[attr.form]': 'selected() ? null : ""',
    '[disabled]': 'isDisabled()',
    '[attr.aria-invalid]': 'item.invalidState() || null',
    '[attr.aria-keyshortcuts]': '!isDisabled() && filled() && selected() ? "Enter" : null',
    '[attr.data-filled]': 'filled() ? "" : null',
    '[attr.data-empty]': 'filled() ? null : ""',
    '[class]': 'classes()',
    '(input)': 'onInput()',
  },
})
export class IvQuestionnaireInput {
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly class = input('')

  protected readonly item = inject(IvQuestionnaireItem)
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement
  protected readonly id = inject(IvIdGenerator).next('iv-questionnaire-input')
  // A static `value` attribute is already set here: it counts as the first answer.
  protected readonly filled = signal(this.el.value.trim() !== '')
  protected readonly isDisabled = computed(() => this.item.disabled() || this.disabled())
  protected readonly selected = computed(() => this.item.isSelected(this.id))
  protected readonly classes = computed(() =>
    cn(
      'cn-questionnaire-input min-h-11 w-full min-w-0 transition-[color,box-shadow,background-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0',
      'selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground',
      this.class(),
    ),
  )

  constructor() {
    const unregister = this.item.register({ id: this.id, el: this.el, kind: 'input', initial: this.filled(), disabled: this.isDisabled })
    inject(DestroyRef).onDestroy(unregister)
  }

  protected onInput(): void {
    this.filled.set(this.el.value.trim() !== '')
    this.item.select(this.id, this.filled())
  }
}

/** Says what the question still needs. Shown after a failed Next or Submit. */
@Component({
  selector: 'p[ivQuestionnaireError]',
  host: {
    'data-slot': 'questionnaire-error',
    '[id]': 'id',
    '[hidden]': '!item.invalidState()',
    '[attr.role]': 'item.invalidState() ? "alert" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>{{
    item.required() ? 'Choose an answer to continue.' : 'Choose an answer or skip this question.'
  }}</ng-content>`,
})
export class IvQuestionnaireError {
  readonly class = input('')

  protected readonly item = inject(IvQuestionnaireItem)
  protected readonly id = inject(IvIdGenerator).next('iv-questionnaire-error')
  protected readonly classes = computed(() => cn('cn-questionnaire-error text-destructive', this.class()))

  constructor() {
    this.item.errorIds.update((ids) => [...ids, this.id])
    inject(DestroyRef).onDestroy(() => this.item.errorIds.update((ids) => ids.filter((id) => id !== this.id)))
  }
}

/** The row of Previous, Skip, Next and Submit. */
@Component({
  selector: 'iv-questionnaire-actions',
  host: { 'data-slot': 'questionnaire-actions', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvQuestionnaireActions {
  readonly class = input('')

  protected readonly classes = computed(() =>
    cn('cn-questionnaire-actions grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center', this.class()),
  )
}

/** A navigation button: hidden and out of the tab order while it does not apply. */
@Directive({
  host: {
    '[attr.type]': 'type',
    '[attr.data-slot]': '"questionnaire-" + slot',
    '[hidden]': '!visible()',
    '[attr.inert]': 'visible() ? null : ""',
    '[attr.aria-hidden]': 'visible() ? null : "true"',
    '[attr.tabindex]': 'visible() ? null : -1',
    '[attr.aria-keyshortcuts]': 'visible() && enter ? "Enter" : null',
    '[attr.data-visible]': 'visible() ? "" : null',
    '[attr.data-hidden]': 'visible() ? null : ""',
    '[attr.data-status]': 'root.active()?.status() ?? null',
    '[attr.data-size]': 'size()',
    '[attr.data-variant]': 'variant()',
    '[class]': 'classes()',
    '(click)': 'act()',
  },
})
abstract class QuestionnaireButton {
  protected abstract readonly slot: string
  protected abstract readonly variant: InputSignal<ButtonVariants['variant']>
  protected abstract readonly visible: Signal<boolean>
  protected readonly type: 'button' | 'submit' = 'button'
  protected readonly enter: boolean = false
  readonly size = input<ButtonVariants['size']>('default')
  readonly class = input('')

  protected readonly root = inject(IvQuestionnaire)
  protected readonly classes = computed(() =>
    cn(
      buttonVariants({ variant: this.variant(), size: this.size() }),
      `cn-questionnaire-${this.slot} ${this.layout} row-start-1 min-h-11 sm:min-h-0`,
      this.class(),
    ),
  )
  protected abstract readonly layout: string
  protected act(): void {}
}

@Component({
  selector: 'button[ivQuestionnairePrevious]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>Previous</ng-content>`,
})
export class IvQuestionnairePrevious extends QuestionnaireButton {
  readonly variant = input<ButtonVariants['variant']>('outline')
  protected readonly slot = 'previous'
  protected readonly layout = 'col-start-1 justify-self-start'
  protected readonly visible = computed(() => this.root.total() > 1 && !this.root.first())
  protected override act(): void {
    this.root.goPrevious()
  }
}

@Component({
  selector: 'button[ivQuestionnaireSkip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>Skip</ng-content>`,
})
export class IvQuestionnaireSkip extends QuestionnaireButton {
  readonly variant = input<ButtonVariants['variant']>('outline')
  protected readonly slot = 'skip'
  protected readonly layout = 'col-start-2 justify-self-end'
  protected readonly visible = computed(() => this.root.active()?.required() === false)
  protected override act(): void {
    this.root.skip()
  }
}

@Component({
  selector: 'button[ivQuestionnaireNext]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>Next</ng-content>`,
})
export class IvQuestionnaireNext extends QuestionnaireButton {
  readonly variant = input<ButtonVariants['variant']>('default')
  protected readonly slot = 'next'
  protected readonly layout = 'col-start-3 justify-self-end'
  protected override readonly enter = true
  protected readonly visible = computed(() => this.root.total() > 1 && !this.root.last())
  protected override act(): void {
    this.root.goNext()
  }
}

@Component({
  selector: 'button[ivQuestionnaireSubmit]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>Submit</ng-content>`,
})
export class IvQuestionnaireSubmit extends QuestionnaireButton {
  readonly variant = input<ButtonVariants['variant']>('default')
  protected readonly slot = 'submit'
  protected readonly layout = 'col-start-3 justify-self-end'
  protected override readonly type = 'submit'
  protected override readonly enter = true
  protected readonly visible = computed(() => this.root.total() > 0 && this.root.last())
}

export const IV_QUESTIONNAIRE_IMPORTS = [
  IvQuestionnaire,
  IvQuestionnaireProgress,
  IvQuestionnaireItem,
  IvQuestionnaireTitle,
  IvQuestionnaireDescription,
  IvQuestionnaireChoices,
  IvQuestionnaireChoice,
  IvQuestionnaireChoiceDescription,
  IvQuestionnaireInput,
  IvQuestionnaireError,
  IvQuestionnaireActions,
  IvQuestionnairePrevious,
  IvQuestionnaireSkip,
  IvQuestionnaireNext,
  IvQuestionnaireSubmit,
] as const
