import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, effect, inject, output, signal, viewChild } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IV_STEPPER_IMPORTS, IvStepper } from '@inlaylab/ivorie/stepper'
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input'

export interface SetupValue {
  name: string
  workspace: string
  invites: string[]
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const required = () => new FormControl('', { nonNullable: true, validators: [Validators.required] })

/** Setup in three steps. A step opens once the ones before it are valid. Your app handles `finished`. */
@Component({
  selector: 'app-onboarding-01-wizard',
  imports: [ReactiveFormsModule, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_INPUT_IMPORTS, IV_STEPPER_IMPORTS, IV_TAGS_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card>
      @if (done()) {
        <iv-card-header>
          <iv-card-title #doneTitle tabindex="-1" class="outline-none">Your workspace is ready</iv-card-title>
          <iv-card-description>{{ workspace.value.workspace }} is set up. {{ sent() }}</iv-card-description>
        </iv-card-header>
      } @else {
        <iv-card-header>
          <iv-card-title>Set up your workspace</iv-card-title>
          <iv-card-description>Three short steps. You can change all of it later.</iv-card-description>
        </iv-card-header>
        <iv-card-content>
          <iv-stepper #stepper linear [(activeStep)]="step">
            <iv-stepper-list aria-label="Setup steps">
              @for (s of steps; track s.title) {
                <iv-stepper-item [completed]="!$last && s.group.valid" [invalid]="s.group.invalid && s.group.touched">
                  <button ivStepperTrigger>
                    <iv-stepper-indicator />
                    <iv-stepper-title [class]="step() === $index ? '' : 'max-sm:sr-only'">{{ s.title }}</iv-stepper-title>
                  </button>
                  @if (!$last) {
                    <iv-stepper-separator />
                  }
                </iv-stepper-item>
              }
            </iv-stepper-list>

            <iv-stepper-content [formGroup]="profile">
              <h2 id="onboarding-01-step-0" tabindex="-1" class="mb-3 text-sm font-medium outline-none">About you</h2>
              <iv-field [invalid]="show(profile.controls.name)">
                <label ivLabel for="onboarding-01-name">Your name</label>
                <input ivInput id="onboarding-01-name" autocomplete="name" formControlName="name" [attr.aria-invalid]="show(profile.controls.name) || null" />
                <iv-field-error [message]="show(profile.controls.name) ? 'Enter your name.' : ''" />
              </iv-field>
            </iv-stepper-content>

            <iv-stepper-content [formGroup]="workspace">
              <h2 id="onboarding-01-step-1" tabindex="-1" class="mb-3 text-sm font-medium outline-none">Name your workspace</h2>
              <iv-field [invalid]="show(workspace.controls.workspace)">
                <label ivLabel for="onboarding-01-workspace">Workspace name</label>
                <input ivInput id="onboarding-01-workspace" autocomplete="organization" formControlName="workspace" [attr.aria-invalid]="show(workspace.controls.workspace) || null" />
                <iv-field-error [message]="show(workspace.controls.workspace) ? 'Enter a workspace name.' : ''" />
              </iv-field>
            </iv-stepper-content>

            <iv-stepper-content>
              <h2 id="onboarding-01-step-2" tabindex="-1" class="mb-3 text-sm font-medium outline-none">Invite your team</h2>
              <iv-field>
                <label ivLabel for="onboarding-01-invites">Email addresses</label>
                <iv-tags-input id="onboarding-01-invites" placeholder="Add an email" [value]="emails()" [validate]="isEmail" (valueChange)="emails.set($event)" />
                <p ivFieldDescription>Press Enter or comma after each address. This step is optional.</p>
              </iv-field>
            </iv-stepper-content>

            <div class="mt-6 flex justify-between">
              <button ivButton variant="outline" type="button" [disabled]="step() === 0" (click)="back(stepper)">Back</button>
              <button ivButton type="button" data-next (click)="next(stepper)">{{ step() === steps.length - 1 ? 'Finish' : 'Next' }}</button>
            </div>
          </iv-stepper>
        </iv-card-content>
      }
    </iv-card>
  `,
})
export class SetupWizard {
  readonly finished = output<SetupValue>()

  protected readonly step = signal(0)
  protected readonly done = signal(false)
  protected readonly emails = signal<string[]>([])
  protected readonly sent = signal('')
  protected readonly isEmail = (tag: string) => EMAIL.test(tag)
  protected readonly profile = new FormGroup({ name: required() })
  protected readonly workspace = new FormGroup({ workspace: required() })
  protected readonly steps: { title: string; group: FormGroup }[] = [
    { title: 'You', group: this.profile },
    { title: 'Workspace', group: this.workspace },
    { title: 'Team', group: new FormGroup({}) },
  ]

  private readonly injector = inject(Injector)
  private readonly host: HTMLElement = inject(ElementRef).nativeElement
  private readonly doneTitle = viewChild('doneTitle', { read: ElementRef })

  constructor() {
    effect(() => this.doneTitle()?.nativeElement.focus())
  }

  protected show(control: FormControl<string>): boolean {
    return control.invalid && control.touched
  }

  protected back(stepper: IvStepper): void {
    stepper.prev()
    this.focusStep()
  }

  protected next(stepper: IvStepper): void {
    const group = this.steps[this.step()].group
    group.markAllAsTouched()
    if (group.invalid) return
    if (this.step() === this.steps.length - 1) return this.finish()
    stepper.next()
    this.focusStep()
  }

  private focusStep(): void {
    afterNextRender(() => this.host.querySelector<HTMLElement>(`#onboarding-01-step-${this.step()}`)?.focus(), { injector: this.injector })
  }

  private finish(): void {
    const invites = this.emails()
    this.sent.set(invites.length ? `Invites go to ${invites.join(', ')}.` : 'You can invite people from settings.')
    this.finished.emit({ name: this.profile.getRawValue().name, workspace: this.workspace.getRawValue().workspace, invites })
    this.done.set(true)
  }
}
