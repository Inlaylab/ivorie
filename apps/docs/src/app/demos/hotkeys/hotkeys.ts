import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_HOTKEYS_IMPORTS, IvHotkeys, IvHotkeysDialog } from '@inlaylab/ivorie/hotkeys';
import { IvInput } from '@inlaylab/ivorie/input';

@Component({
  selector: 'demo-hotkeys',
  imports: [IV_HOTKEYS_IMPORTS, IvButton, IvInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-sm flex-col gap-3">
      <input ivInput aria-label="Search deploys" placeholder="Search deploys" ivHotkey="f" hotkeyDescription="Search deploys" />
      <div class="flex flex-wrap items-center gap-2">
        <button ivButton type="button" ivHotkey="n" hotkeyDescription="Start a deploy" (click)="last.set('Deploy started')">
          New deploy
          <iv-hotkey-keys combo="n" />
        </button>
        <button ivButton type="button" variant="outline" (click)="help().show()">
          Shortcuts
          <iv-hotkey-keys combo="?" />
        </button>
      </div>
      <p class="text-muted-foreground text-sm" aria-live="polite">{{ last() }}</p>
      <iv-hotkeys-dialog />
    </div>
  `,
})
export default class HotkeysDemo {
  protected readonly help = viewChild.required(IvHotkeysDialog);
  protected readonly last = signal('Press g then h for history.');

  constructor() {
    const remove = inject(IvHotkeys).add('g h', () => this.last.set('History opened'), {
      description: 'Go to history',
    });
    inject(DestroyRef).onDestroy(remove);
  }
}
