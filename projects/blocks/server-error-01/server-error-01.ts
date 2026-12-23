import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCopyButton } from '@inlaylab/ivorie/copy-button'
import { request, retryRequest } from './data'

export const meta = {
  title: 'Server Error 01',
  description: 'A 500 page with retry, the request id to copy for support, and a link to the status page.',
  category: 'errors',
  tags: ['500', 'retry'],
}

/** The 500 page. */
@Component({
  selector: 'app-server-error-01',
  imports: [IvButton, IvCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-md flex-col items-start gap-4 py-8">
      <h1 class="text-2xl font-semibold">Something went wrong on our side</h1>
      <p class="text-muted-foreground text-sm">Error 500 at {{ request.time }}. Your data is safe. Try again, or check whether Acme has an incident.</p>
      <div class="bg-muted flex w-full items-center gap-2 rounded-lg py-1 pr-1 pl-3 text-sm">
        <span class="text-muted-foreground shrink-0">Request id</span>
        <code class="min-w-0 flex-1 font-mono break-all">{{ request.id }}</code>
        <button ivCopyButton class="size-11 @lg/main:size-8" [value]="request.id" label="Copy request id"></button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button ivButton class="min-h-11 aria-disabled:opacity-50 @lg/main:min-h-0" data-retry [attr.aria-disabled]="retrying()" (click)="retry()">Try again</button>
        <a ivButton variant="link" class="min-h-11 @lg/main:min-h-0" [href]="request.statusUrl">Status page</a>
      </div>
      <p role="status" class="min-h-5 text-sm">{{ message() }}</p>
    </div>
  `,
})
export class ServerError01 {
  protected readonly request = request
  protected readonly retrying = signal(false)
  private readonly failures = signal(0)
  private readonly worked = signal(false)

  protected readonly message = computed(() => {
    if (this.retrying()) return 'Retrying'
    if (this.worked()) return 'The request went through. Reload the page to continue.'
    const n = this.failures()
    return n ? `Still failing after ${n} ${n === 1 ? 'retry' : 'retries'}.` : ''
  })

  protected async retry(): Promise<void> {
    if (this.retrying()) return
    this.retrying.set(true)
    const ok = await retryRequest().catch(() => false)
    this.worked.set(ok)
    if (!ok) this.failures.update((n) => n + 1)
    this.retrying.set(false)
  }
}
