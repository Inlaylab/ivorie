import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IV_QUESTIONNAIRE_IMPORTS } from '@inlaylab/ivorie/questionnaire';

@Component({
  selector: 'demo-questionnaire',
  imports: [IV_QUESTIONNAIRE_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form ivQuestionnaire shortcuts="letters" class="w-full max-w-md" (submitted)="submit($event)">
      <iv-questionnaire-progress />
      <fieldset ivQuestionnaireItem name="framework" required>
        <legend ivQuestionnaireTitle>Which framework do you build with?</legend>
        <p ivQuestionnaireDescription>Pick one, or type your own.</p>
        <iv-questionnaire-choices>
          <label ivQuestionnaireChoice value="angular">Angular</label>
          <label ivQuestionnaireChoice value="analog">
            Analog
            <iv-questionnaire-choice-description>Full-stack Angular</iv-questionnaire-choice-description>
          </label>
          <input ivQuestionnaireInput aria-label="Another framework" placeholder="Another framework…" />
        </iv-questionnaire-choices>
        <p ivQuestionnaireError></p>
      </fieldset>
      <fieldset ivQuestionnaireItem name="theme">
        <legend ivQuestionnaireTitle>Which theme do you like?</legend>
        <iv-questionnaire-choices>
          <label ivQuestionnaireChoice value="slate">Slate</label>
          <label ivQuestionnaireChoice value="maia">Maia</label>
          <label ivQuestionnaireChoice value="lyra">Lyra</label>
        </iv-questionnaire-choices>
        <p ivQuestionnaireError></p>
      </fieldset>
      <iv-questionnaire-actions>
        <button ivQuestionnairePrevious></button>
        <button ivQuestionnaireSkip></button>
        <button ivQuestionnaireNext></button>
        <button ivQuestionnaireSubmit></button>
      </iv-questionnaire-actions>
      @if (sent(); as sent) {
        <p class="text-sm text-muted-foreground">Sent: {{ sent }}</p>
      }
    </form>
  `,
})
export default class QuestionnaireDemo {
  protected readonly sent = signal('');

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    const answers = [...new FormData(event.target as HTMLFormElement)].map(([name, value]) => `${name}: ${value}`);
    this.sent.set(answers.join(', ') || 'no answers');
  }
}
