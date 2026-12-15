import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvInput, IvLabel } from '@inlaylab/ivorie/input';
import { IV_STEPPER_IMPORTS, IvStepper } from '@inlaylab/ivorie/stepper';

@Component({
  selector: 'demo-stepper-linear-form',
  imports: [IV_STEPPER_IMPORTS, IvButton, IvInput, IvLabel, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-stepper #stepper linear class="w-full max-w-xl" [(activeStep)]="step">
      <iv-stepper-list aria-label="Create an account">
        @for (s of steps; track s.title; let i = $index) {
          <iv-stepper-item [completed]="s.group.valid" [invalid]="s.group.invalid && s.group.touched">
            <button ivStepperTrigger>
              <iv-stepper-indicator />
              <iv-stepper-title>{{ s.title }}</iv-stepper-title>
            </button>
            @if (!$last) {
              <iv-stepper-separator />
            }
          </iv-stepper-item>
        }
      </iv-stepper-list>

      <iv-stepper-content [formGroup]="account" class="grid gap-2">
        <label ivLabel for="email">Email</label>
        <input ivInput id="email" type="email" formControlName="email" placeholder="ada@example.com" />
      </iv-stepper-content>
      <iv-stepper-content [formGroup]="profile" class="grid gap-2">
        <label ivLabel for="name">Display name</label>
        <input ivInput id="name" formControlName="name" placeholder="Ada" />
      </iv-stepper-content>
      <iv-stepper-content class="text-sm">
        {{ account.value.email }} will sign in as {{ profile.value.name }}.
      </iv-stepper-content>

      <div class="flex justify-between">
        <button ivButton variant="outline" [disabled]="step() === 0" (click)="stepper.prev()">Back</button>
        <button ivButton (click)="next(stepper)">{{ step() === steps.length - 1 ? 'Create' : 'Next' }}</button>
      </div>
    </iv-stepper>
  `,
})
export default class StepperLinearFormDemo {
  protected readonly step = signal(0);
  protected readonly account = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
  protected readonly profile = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly review = new FormGroup({});
  protected readonly steps = [
    { title: 'Account', group: this.account },
    { title: 'Profile', group: this.profile },
    { title: 'Review', group: this.review },
  ];

  /** Shows the open step's errors, then moves on if its form is valid. */
  protected next(stepper: IvStepper): void {
    this.steps[this.step()].group.markAllAsTouched();
    stepper.next();
  }
}
