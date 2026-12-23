import { ChangeDetectionStrategy, Component, computed, forwardRef, input, linkedSignal, output, signal } from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { IV_COMBOBOX_IMPORTS } from '@inlaylab/ivorie/combobox'
import { cn } from '@inlaylab/ivorie/core'

export interface IvModel {
  id: string
  name: string
  /** A short line under the name: what the model is good at. */
  description?: string
}

/** Picks a model from a list with search. Works with `[value]` and `(valueChange)`, `ngModel` and reactive forms. */
@Component({
  selector: 'iv-model-picker',
  imports: [...IV_COMBOBOX_IMPORTS],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvModelPicker), multi: true }],
  host: { 'data-slot': 'model-picker', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-combobox [value]="selected()" [disabled]="isDisabled()" (valueChange)="select($event)">
      <iv-combobox-input [aria-label]="label()" placeholder="Search models" />
      <iv-combobox-content>
        <iv-combobox-empty>No model found.</iv-combobox-empty>
        <iv-combobox-list>
          @for (model of models(); track model.id) {
            <iv-combobox-item [value]="model.id" [label]="model.name">
              <span class="flex min-w-0 flex-col">
                <span class="truncate">{{ model.name }}</span>
                @if (model.description) {
                  <span class="text-muted-foreground truncate text-xs">{{ model.description }}</span>
                }
              </span>
            </iv-combobox-item>
          }
        </iv-combobox-list>
      </iv-combobox-content>
    </iv-combobox>
  `,
})
export class IvModelPicker implements ControlValueAccessor {
  readonly models = input.required<readonly IvModel[]>()
  /** The chosen model's id. */
  readonly value = input<string | null>(null)
  readonly disabled = input(false)
  /** Names the field for screen readers. */
  readonly label = input('Model')
  readonly class = input('')

  readonly valueChange = output<string | null>()

  protected readonly selected = linkedSignal(this.value)
  private readonly formDisabled = signal(false)
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled())
  protected readonly classes = computed(() => cn('block w-56', this.class()))

  private onChange = (_: string | null) => {}
  private onTouched = () => {}

  protected select(value: string | string[] | null): void {
    const id = typeof value === 'string' ? value : null
    this.selected.set(id)
    this.onChange(id)
    this.onTouched()
    this.valueChange.emit(id)
  }

  writeValue(value: string | null): void { this.selected.set(value) }
  registerOnChange(fn: (_: string | null) => void): void { this.onChange = fn }
  registerOnTouched(fn: () => void): void { this.onTouched = fn }
  setDisabledState(disabled: boolean): void { this.formDisabled.set(disabled) }
}
