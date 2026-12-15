import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { IvIdGenerator, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvInputGroup, IvInputGroupAddon, IvInputGroupButton, IvInputGroupInput } from '@inlaylab/ivorie/input'
import { IvMeter } from '@inlaylab/ivorie/meter'

/** One password requirement: shown as a line in the list, met when `test` returns true. */
export interface IvPasswordRule {
  label: string
  test: (value: string) => boolean
}

/**
 * A password field with a show/hide toggle. With `rules`, it lists each rule as met or not and draws a
 * meter with one tick per rule: below half met is bad, all but one is warn, all is good.
 * Strength here means "meets your rules"; it does not guess entropy.
 */
@Component({
  selector: 'iv-password-input',
  imports: [IvIcon, IvInputGroup, IvInputGroupAddon, IvInputGroupButton, IvInputGroupInput, IvMeter],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvPasswordInput), multi: true }],
  host: {
    'data-slot': 'password-input',
    '[attr.id]': 'null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-input-group>
      <input
        ivInputGroupInput
        data-slot="password-input-input"
        spellcheck="false"
        autocapitalize="off"
        [type]="visible() ? 'text' : 'password'"
        [attr.id]="id()"
        [attr.name]="name()"
        [attr.autocomplete]="autocomplete()"
        [attr.placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="rules().length ? rulesId : null"
        [disabled]="isDisabled()"
        [value]="value()"
        (input)="onInput($any($event.target).value)"
        (blur)="onTouched()"
      />
      <iv-input-group-addon align="inline-end">
        <iv-input-group-button
          data-slot="password-input-toggle"
          size="icon-xs"
          aria-label="Show password"
          [aria-pressed]="visible()"
          [disabled]="isDisabled()"
          (click)="visible.set(!visible())"
        >
          <svg [ivIcon]="visible() ? 'eye-off' : 'eye'" aria-hidden="true"></svg>
        </iv-input-group-button>
      </iv-input-group-addon>
    </iv-input-group>
    @if (rules().length) {
      <iv-meter
        data-slot="password-input-meter"
        aria-label="Password strength"
        [value]="metCount()"
        [max]="rules().length"
        [ticks]="rules().length"
        [low]="rules().length / 2"
        [high]="rules().length - 0.5"
        [optimum]="rules().length"
      />
      <ul data-slot="password-input-rules" class="cn-password-input-rules flex flex-col" [id]="rulesId">
        @for (rule of rules(); track rule.label; let i = $index) {
          <li
            data-slot="password-input-rule"
            class="cn-password-input-rule flex items-center gap-1.5"
            [attr.data-met]="met()[i] ? '' : null"
          >
            <svg [ivIcon]="met()[i] ? 'check' : 'x'" class="size-3.5 shrink-0" aria-hidden="true"></svg>
            {{ rule.label }}
            <span class="sr-only">{{ met()[i] ? '(met)' : '(not met)' }}</span>
          </li>
        }
      </ul>
    }
  `,
})
export class IvPasswordInput implements ControlValueAccessor {
  readonly valueInput = input('', { alias: 'value' })
  /** Requirements to show under the field. Empty: no list and no meter. */
  readonly rules = input<readonly IvPasswordRule[]>([])
  readonly disabled = input(false)
  /** `current-password` to sign in, `new-password` to sign up or change it. */
  readonly autocomplete = input('current-password')
  readonly placeholder = input<string | null>(null)
  readonly name = input<string | null>(null)
  readonly id = input<string | null>(null)
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' })
  readonly class = input('')

  readonly valueChange = output<string>()

  readonly value = linkedSignal(() => this.valueInput() ?? '')
  /** True while the password shows as plain text. */
  readonly visible = signal(false)
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())

  protected readonly rulesId = inject(IvIdGenerator).next('iv-password-rules')
  protected readonly met = computed(() => this.rules().map((r) => r.test(this.value())))
  protected readonly metCount = computed(() => this.met().filter(Boolean).length)

  protected readonly classes = computed(() => cn('cn-password-input flex w-full flex-col gap-2', this.class()))

  private onChange = (_: string) => {}
  onTouched = () => {}

  protected onInput(next: string) {
    this.value.set(next)
    this.onChange(next)
    this.valueChange.emit(next)
  }

  writeValue(value: string | null) { this.value.set(value ?? '') }
  registerOnChange(fn: (_: string) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

export const IV_PASSWORD_INPUT_IMPORTS = [IvPasswordInput] as const
