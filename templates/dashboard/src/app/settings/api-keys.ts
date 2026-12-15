import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IvButton } from '@inlaylab/ivorie/button';
import { IvCopyButton } from '@inlaylab/ivorie/copy-button';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { ApiKey, DashboardApi } from '../api';

@Component({
  selector: 'app-api-keys',
  imports: [DatePipe, IvButton, IvCopyButton, IV_INPUT_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-10' },
  template: `
    <section aria-labelledby="new-key">
      <h2 id="new-key" class="font-medium">New key</h2>
      <form class="mt-4 flex max-w-md flex-wrap items-end gap-3" (submit)="$event.preventDefault(); create()">
        <div class="flex min-w-48 flex-1 flex-col gap-2">
          <label ivLabel for="key-name">Name</label>
          <input #box ivInput id="key-name" class="pointer-coarse:h-11" autocomplete="off" placeholder="What will use it" [value]="name()" (input)="name.set(box.value)" />
        </div>
        <button ivButton type="submit" class="pointer-coarse:h-11">Create key</button>
      </form>
      <div role="status">
        @if (secret()) {
          <div class="mt-4 rounded-lg border p-4 text-sm">
            <p>Copy the key now. You will not see it again.</p>
            <p class="mt-2 flex items-center gap-2">
              <code class="min-w-0 break-all">{{ secret() }}</code>
              <button ivCopyButton [value]="secret()" label="Copy the key"></button>
            </p>
          </div>
        }
      </div>
    </section>
    <section aria-labelledby="keys">
      <h2 id="keys" #list tabindex="-1" class="font-medium outline-none">Your keys</h2>
      <ul class="mt-4 divide-y rounded-lg border">
        @for (key of api.keys(); track key.id) {
          <li class="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <span class="min-w-40 flex-1">
              <span class="block font-medium">{{ key.name }}</span>
              <span class="text-muted-foreground block"><code>{{ key.hint }}</code>, created {{ key.created | date: 'd MMM y' }}</span>
            </span>
            <button ivButton type="button" [variant]="revoking() === key.id ? 'destructive' : 'outline'" class="pointer-coarse:h-11" [attr.aria-label]="(revoking() === key.id ? 'Confirm revoking ' : 'Revoke ') + key.name" (click)="revoke(key)">
              {{ revoking() === key.id ? 'Confirm' : 'Revoke' }}
            </button>
          </li>
        } @empty {
          <li class="text-muted-foreground px-4 py-3 text-sm">No keys yet.</li>
        }
      </ul>
    </section>
  `,
})
export default class ApiKeys {
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  protected readonly api = inject(DashboardApi);
  protected readonly name = signal('');
  protected readonly secret = signal('');
  /** The key whose Revoke was clicked once. */
  protected readonly revoking = signal('');

  protected create(): void {
    const name = this.name().trim();
    if (!name) return this.box().nativeElement.focus();
    this.secret.set(this.api.createKey(name));
    this.name.set('');
  }

  protected revoke(key: ApiKey): void {
    if (this.revoking() !== key.id) return this.revoking.set(key.id);
    this.api.revokeKey(key.id);
    this.revoking.set('');
    // The row with the button is gone.
    this.list().nativeElement.focus();
  }
}
