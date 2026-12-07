import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_STEPPER_IMPORTS } from '@inlaylab/ivorie/stepper';

@Component({
  selector: 'demo-stepper-vertical',
  imports: [IV_STEPPER_IMPORTS, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <iv-stepper #stepper orientation="vertical" class="w-full max-w-xl" [(activeStep)]="step">
      <iv-stepper-list aria-label="Ship a release" class="w-48">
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
        <iv-stepper-content class="flex flex-col items-start gap-4 text-sm">
          <p>{{ s.body }}</p>
          <button ivButton size="sm" (click)="stepper.next()">{{ $last ? 'Done' : 'Continue' }}</button>
        </iv-stepper-content>
      }
    </iv-stepper>
  `,
})
export default class StepperVerticalDemo {
  protected readonly step = signal(0);
  protected readonly steps = [
    { title: 'Tests', description: 'All green', body: 'Run the full suite on the release branch.' },
    { title: 'Notes', description: 'What changed', body: 'Write the release notes from the merged pull requests.' },
    { title: 'Publish', description: 'Tag and push', body: 'Tag the commit and publish the package.' },
  ];
}
