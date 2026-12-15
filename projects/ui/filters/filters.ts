import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  LOCALE_ID,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCheckbox } from '@inlaylab/ivorie/checkbox'
import { cn } from '@inlaylab/ivorie/core'
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvInput } from '@inlaylab/ivorie/input'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IV_POPOVER_IMPORTS } from '@inlaylab/ivorie/popover'
import { IvFilterOperator, IvFilterRule } from './apply'

export type IvFilterType = 'text' | 'number' | 'date' | 'select'

export interface IvFilterField {
  id: string
  label: string
  type: IvFilterType
  /** The choices of a `select` field. */
  options?: readonly { value: string; label: string }[]
}

export interface IvFilterView {
  name: string
  rules: IvFilterRule[]
}

const IS = { value: 'is', label: 'is' } as const
const IS_NOT = { value: 'is-not', label: 'is not' } as const

// The first operator of a type is the one a new rule starts with.
const OPERATORS: Record<IvFilterType, readonly { value: IvFilterOperator; label: string }[]> = {
  text: [{ value: 'contains', label: 'contains' }, { value: 'not-contains', label: 'does not contain' }, IS, IS_NOT],
  number: [IS, IS_NOT, { value: 'gt', label: 'greater than' }, { value: 'lt', label: 'less than' }],
  date: [IS, { value: 'before', label: 'before' }, { value: 'after', label: 'after' }],
  select: [IS, IS_NOT],
}

/** A filter bar: one chip per rule, a menu to add one, and saved views the app stores. */
@Component({
  selector: 'iv-filters',
  imports: [
    IvButton,
    IvCheckbox,
    IvIcon,
    IvInput,
    IV_DROPDOWN_MENU_IMPORTS,
    IV_NATIVE_SELECT_IMPORTS,
    IV_POPOVER_IMPORTS,
  ],
  host: { 'data-slot': 'filters', 'role': 'group', '[attr.aria-label]': 'ariaLabel()', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span aria-live="polite" class="sr-only">{{ message() }}</span>

    <!-- By position: a rule is replaced on every edit, and its open editor must stay. -->
    @for (chip of chips(); track $index; let i = $index) {
      <span data-slot="filters-chip" class="cn-filters-chip inline-flex max-w-full items-center">
        <iv-popover [open]="editing() === i" (openChange)="editing.set($event ? i : null)">
          <button
            type="button"
            ivPopoverTrigger
            class="cn-filters-chip-button flex min-w-0 items-center gap-1 outline-none pointer-coarse:min-h-11"
            [disabled]="disabled()"
          >
            <span class="cn-filters-chip-field">{{ chip.label }}</span>&ngsp;
            <span class="cn-filters-chip-operator">{{ chip.operatorLabel }}</span>&ngsp;
            <span class="cn-filters-chip-value truncate">{{ chip.text }}</span>
          </button>
          <iv-popover-content align="start" class="flex w-64 flex-col gap-2">
            <iv-popover-title>{{ chip.label }}</iv-popover-title>
            <iv-native-select class="w-full">
              <select
                ivNativeSelect
                class="w-full"
                aria-label="Operator"
                (change)="patch(i, { operator: $any($event.target).value })"
              >
                @for (op of chip.operators; track op.value) {
                  <option ivNativeSelectOption [value]="op.value" [selected]="op.value === chip.rule.operator">
                    {{ op.label }}
                  </option>
                }
              </select>
            </iv-native-select>
            @if (chip.type === 'select') {
              <div role="group" [attr.aria-label]="chip.label" class="flex max-h-60 flex-col overflow-y-auto">
                @for (option of chip.options; track option.value) {
                  <label class="cn-filters-option flex items-center gap-2 pointer-coarse:min-h-11">
                    <iv-checkbox
                      [checked]="chip.picked.includes(option.value)"
                      (checkedChange)="pick(i, option.value, $event)"
                    />
                    {{ option.label }}
                  </label>
                }
              </div>
            } @else {
              <input
                ivInput
                aria-label="Value"
                [type]="chip.type"
                [value]="chip.rule.value ?? ''"
                (input)="type(i, chip.type, $any($event.target))"
                (keydown.enter)="editing.set(null)"
              />
            }
          </iv-popover-content>
        </iv-popover>
        <button
          type="button"
          data-slot="filters-remove"
          class="cn-filters-chip-remove grid shrink-0 place-items-center self-stretch outline-none pointer-coarse:min-w-11 [&_svg]:size-3.5"
          [attr.aria-label]="'Remove filter ' + chip.summary"
          [disabled]="disabled()"
          (click)="remove(i)"
        >
          <svg ivIcon="x" aria-hidden="true"></svg>
        </button>
      </span>
    }

    <iv-dropdown-menu>
      <button ivButton ivDropdownMenuTrigger variant="outline" size="sm" data-filters-add [disabled]="disabled()">
        <svg ivIcon="plus" class="size-4" aria-hidden="true"></svg>
        Add filter
      </button>
      <iv-dropdown-menu-content>
        @for (field of fields(); track field.id) {
          <iv-dropdown-menu-item (select)="add(field)">{{ field.label }}</iv-dropdown-menu-item>
        }
      </iv-dropdown-menu-content>
    </iv-dropdown-menu>

    @if (value().length) {
      <button ivButton variant="ghost" size="sm" [disabled]="disabled()" (click)="clear()">Clear</button>
    }

    @if (views()?.length) {
      <iv-dropdown-menu>
        <button ivButton ivDropdownMenuTrigger variant="ghost" size="sm" [disabled]="disabled()">
          Views
          <svg ivIcon="chevron-down" class="size-4" aria-hidden="true"></svg>
        </button>
        <iv-dropdown-menu-content>
          @for (view of views(); track view.name) {
            <iv-dropdown-menu-item (select)="apply(view)">{{ view.name }}</iv-dropdown-menu-item>
          }
        </iv-dropdown-menu-content>
      </iv-dropdown-menu>
    }

    @if (views() && value().length) {
      <iv-popover [(open)]="saving">
        <button ivButton ivPopoverTrigger variant="ghost" size="sm" [disabled]="disabled()">Save view</button>
        <iv-popover-content align="start" class="w-64">
          <iv-popover-title>Save view</iv-popover-title>
          <form class="mt-2 flex gap-2" (submit)="$event.preventDefault(); save(name.value)">
            <input #name ivInput aria-label="View name" placeholder="Name" autocomplete="off" required />
            <button ivButton size="sm" type="submit">Save</button>
          </form>
        </iv-popover-content>
      </iv-popover>
    }
  `,
})
export class IvFilters {
  readonly fields = input.required<readonly IvFilterField[]>()
  /** The rules, all of which a row must match. */
  readonly value = model<IvFilterRule[]>([])
  /** Saved views to pick from. Bind it (also with `[]`) to offer "Save view". */
  readonly views = input<readonly IvFilterView[]>()
  readonly disabled = input(false)
  readonly ariaLabel = input('Filters', { alias: 'aria-label' })
  readonly class = input('')
  /** Store this view; it comes back through `views`. */
  readonly saveView = output<IvFilterView>()

  private readonly locale = inject(LOCALE_ID)
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  private readonly injector = inject(Injector)
  protected readonly editing = signal<number | null>(null)
  protected readonly saving = signal(false)
  protected readonly message = signal('')

  protected readonly classes = computed(() => cn('flex flex-wrap items-center gap-2', this.class()))

  protected readonly chips = computed(() =>
    this.value().map((rule) => {
      const field = this.fields().find((f) => f.id === rule.field)
      const type = field?.type ?? 'text'
      const label = field?.label ?? rule.field
      const options = field?.options ?? []
      const picked = Array.isArray(rule.value) ? rule.value : []
      const operatorLabel = OPERATORS[type].find((o) => o.value === rule.operator)?.label ?? rule.operator
      const text = this.valueText(type, rule.value, options) || '…'
      const summary = `${label} ${operatorLabel} ${text}`
      return { rule, type, label, options, picked, operators: OPERATORS[type], operatorLabel, text, summary }
    }),
  )

  private valueText(type: IvFilterType, value: IvFilterRule['value'], options: NonNullable<IvFilterField['options']>) {
    if (Array.isArray(value)) {
      if (value.length > 2) return `${value.length} selected`
      return value.map((v) => options.find((o) => o.value === v)?.label ?? v).join(', ')
    }
    if (value === null || value === '') return ''
    if (type === 'number') return Number(value).toLocaleString(this.locale)
    if (type !== 'date') return String(value)
    const [year, month, day] = String(value).split('-').map(Number)
    return new Date(year, month - 1, day).toLocaleDateString(this.locale, { dateStyle: 'medium' })
  }

  protected add(field: IvFilterField): void {
    const rule: IvFilterRule = {
      field: field.id,
      operator: OPERATORS[field.type][0].value,
      value: field.type === 'select' ? [] : null,
    }
    this.value.set([...this.value(), rule])
    this.editing.set(this.value().length - 1)
    this.message.set(`${field.label} filter added`)
  }

  protected patch(index: number, change: Partial<IvFilterRule>): void {
    this.value.set(this.value().map((rule, i) => (i === index ? { ...rule, ...change } : rule)))
  }

  protected type(index: number, type: IvFilterType, field: HTMLInputElement): void {
    // A half-typed number or date reads as '': keep the rule, or the binding would erase the typing.
    if (field.validity.badInput) return
    const text = field.value
    this.patch(index, { value: text === '' ? null : type === 'number' ? Number(text) : text })
  }

  protected pick(index: number, option: string, on: boolean): void {
    const now = this.value()[index].value
    const picked = (Array.isArray(now) ? now : []).filter((v) => v !== option)
    this.patch(index, { value: on ? [...picked, option] : picked })
  }

  protected remove(index: number): void {
    this.message.set(`Filter removed: ${this.chips()[index].summary}`)
    this.value.set(this.value().filter((_, i) => i !== index))
    // The focused button is gone: go to the chip now in its place, else to "Add filter".
    afterNextRender(
      () => {
        const el = this.host.nativeElement
        const buttons = el.querySelectorAll<HTMLElement>('[data-slot="filters-remove"]')
        const next = buttons[Math.min(index, buttons.length - 1)] ?? el.querySelector<HTMLElement>('[data-filters-add]')
        next?.focus()
      },
      { injector: this.injector },
    )
  }

  protected clear(): void {
    this.value.set([])
    this.message.set('Filters cleared')
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('[data-filters-add]')?.focus(), {
      injector: this.injector,
    })
  }

  protected apply(view: IvFilterView): void {
    this.value.set([...view.rules])
    this.message.set(`View ${view.name} applied`)
  }

  protected save(text: string): void {
    const name = text.trim()
    if (!name) return
    this.saveView.emit({ name, rules: [...this.value()] })
    this.saving.set(false)
    this.message.set(`View ${name} saved`)
  }
}
