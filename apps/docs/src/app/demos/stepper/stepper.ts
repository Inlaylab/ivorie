import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_STEPPER_IMPORTS } from '@inlaylab/ivorie/stepper';

@Component({
  selector: 'demo-stepper',
  imports: [IV_STEPPER_IMPORTS, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-stepper #stepper class="w-full max-w-xl" [(activeStep)]="step">
      <iv-stepper-list aria-label="Set up a workspace">
        @for (s of steps; track s.title; let i = $index) {
          <iv-stepper-item [completed]="i < step()">
            <button ivStepperTrigger>
              <iv-stepper-indicator />
              <iv-stepper-title>{{ s.title }}</iv-stepper-title>
              <iv-stepper-description>{{ s.description }}</iv-stepper-description>
            </button>
            @if (!$last) {
              <iv-stepper-separator />
            }
          </iv-stepper-item>
        }
      </iv-stepper-list>
      @for (s of steps; track s.title) {
        <iv-stepper-content class="rounded-lg border p-4 text-sm">{{ s.body }}</iv-stepper-content>
      }
      <div class="flex justify-between">
        <button ivButton variant="outline" [disabled]="step() === 0" (click)="stepper.prev()">Back</button>
        <button ivButton [disabled]="step() === steps.length - 1" (click)="stepper.next()">Next</button>
      </div>
    </iv-stepper>
  `,
})
export default class StepperDemo {
  protected readonly step = signal(0);
  protected readonly steps = [
    { title: 'Name', description: 'Pick a name', body: 'Name the workspace. People see it in invites.' },
    { title: 'Team', description: 'Invite people', body: 'Invite the people who will work here. You can add more later.' },
    { title: 'Plan', description: 'Choose a plan', body: 'Start on the free plan. Upgrade when you need more seats.' },
  ];
}
