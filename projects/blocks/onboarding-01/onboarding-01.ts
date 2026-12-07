import { ChangeDetectionStrategy, Component } from '@angular/core'
import { SetupValue, SetupWizard } from './components/setup-wizard'

export const meta = {
  title: 'Onboarding 01',
  description: 'A three-step setup wizard: your profile, your workspace and teammate invites.',
  category: 'onboarding',
  tags: ['wizard', 'steps', 'setup'],
}

/** The page. Replace the handler with your API call. */
@Component({
  selector: 'app-onboarding-01',
  imports: [SetupWizard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-svh w-full items-center justify-center p-6 md:p-10' },
  template: `
    <div class="w-full max-w-xl">
      <app-onboarding-01-wizard (finished)="save($event)" />
    </div>
  `,
})
export class Onboarding01 {
  protected save(value: SetupValue): void {
    // Create the workspace and send the invites here.
    void value
  }
}
