import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, TemplateRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core'
import { IV_ALERT_DIALOG_IMPORTS, IvAlertDialog } from '@inlaylab/ivorie/alert-dialog'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FILE_UPLOAD_IMPORTS, formatFileSize } from '@inlaylab/ivorie/file-upload'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input'
import { IvProgress } from '@inlaylab/ivorie/progress'
import { IvStatus, IvStatusValue } from '@inlaylab/ivorie/status'
import { IndexState, KnowledgeFile, accept, currentUser, files, maxSize } from './data'

export const meta = {
  title: 'Knowledge 01',
  description: 'Knowledge base files: upload by click or drop, the indexing status of each file, search, retry and delete with a confirm.',
  category: 'ai',
  tags: ['files', 'upload', 'search'],
}

const STATES: Record<IndexState, { label: string; dot: IvStatusValue }> = {
  indexing: { label: 'Indexing', dot: 'busy' },
  ready: { label: 'Ready', dot: 'ok' },
  failed: { label: 'Failed', dot: 'error' },
}

/** The page. `index()` stands in for your indexing job. */
@Component({
  selector: 'app-knowledge-01',
  imports: [IV_ALERT_DIALOG_IMPORTS, IvButton, IV_CARD_IMPORTS, IV_FILE_UPLOAD_IMPORTS, IvIcon, IV_INPUT_IMPORTS, IvProgress, IvStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/main block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <header>
        <h1 class="text-xl font-semibold">Knowledge base</h1>
        <p class="text-muted-foreground text-sm">Acme agents answer from these files once they are ready.</p>
      </header>

      <iv-file-upload [value]="picked()" (valueChange)="add($event)" [accept]="accept" [maxSize]="maxSize">
        <iv-file-upload-dropzone>
          <span class="text-foreground font-medium">Drop files here or click to browse</span>
          <span>PDF, Markdown, text or CSV, up to 10 MB each.</span>
        </iv-file-upload-dropzone>
        <!-- Taken files move to the table below, so this only shows the refused ones. -->
        <iv-file-upload-list />
      </iv-file-upload>

      <iv-card>
        <iv-card-header>
          <iv-card-title><h2 #heading tabindex="-1">Files</h2></iv-card-title>
          <iv-card-description role="status">{{ summary() }}</iv-card-description>
        </iv-card-header>
        <iv-card-content class="flex flex-col gap-2">
          <input ivInput type="search" aria-label="Search files" placeholder="Search files" class="pointer-coarse:h-11" [value]="query()" (input)="query.set($any($event.target).value)" />
          <ul class="flex flex-col divide-y" aria-label="Files">
            @for (file of shown(); track file.id) {
              <li class="flex items-center gap-3 py-3" data-testid="file">
                <div class="flex min-w-0 flex-1 flex-col gap-1">
                  <p class="truncate text-sm font-medium">{{ file.name }}</p>
                  <p class="text-muted-foreground text-xs">{{ size(file.size) }}, added by {{ file.addedBy }}</p>
                  <iv-status class="text-xs" [status]="states[file.state].dot">{{ states[file.state].label }}</iv-status>
                  @if (file.state === 'indexing') {
                    <iv-progress [value]="file.progress" [attr.aria-label]="'Indexing ' + file.name" />
                  } @else if (file.error) {
                    <p class="text-destructive text-xs">{{ file.error }}</p>
                  }
                </div>
                @if (file.state === 'failed') {
                  <button ivButton type="button" variant="outline" size="sm" class="pointer-coarse:h-11" [attr.aria-label]="'Retry ' + file.name" (click)="retry(file.id)">
                    Retry
                  </button>
                }
                <button ivButton type="button" variant="ghost" size="icon" class="pointer-coarse:size-11" [attr.aria-label]="'Delete ' + file.name" (click)="confirm(file)">
                  <svg ivIcon="x" aria-hidden="true"></svg>
                </button>
              </li>
            }
          </ul>
          @if (!shown().length) {
            <p class="text-muted-foreground py-6 text-center text-sm">{{ list().length ? 'No files match your search.' : 'No files yet. Add one above.' }}</p>
          }
        </iv-card-content>
      </iv-card>
    </div>

    <ng-template #confirmDelete>
      <iv-alert-dialog-header>
        <iv-alert-dialog-title>Delete {{ doomed()?.name }}?</iv-alert-dialog-title>
        <iv-alert-dialog-description>Agents stop answering from this file. This cannot be undone.</iv-alert-dialog-description>
      </iv-alert-dialog-header>
      <iv-alert-dialog-footer>
        <button ivAlertDialogCancel>Cancel</button>
        <button [ivAlertDialogAction]="true" variant="destructive">Delete file</button>
      </iv-alert-dialog-footer>
    </ng-template>
  `,
})
export class Knowledge01 {
  protected readonly accept = accept
  protected readonly maxSize = maxSize
  protected readonly states = STATES
  protected readonly size = formatFileSize

  protected readonly list = signal<KnowledgeFile[]>(files)
  protected readonly query = signal('')
  /** Always emptied: the upload control hands each file over once. */
  protected readonly picked = signal<File[]>([])
  protected readonly doomed = signal<KnowledgeFile | null>(null)

  private readonly dialog = inject(IvAlertDialog)
  private readonly template = viewChild.required<TemplateRef<unknown>>('confirmDelete')
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading')
  private timer: ReturnType<typeof setInterval> | undefined
  private count = 0

  protected readonly shown = computed(() => {
    const query = this.query().trim().toLowerCase()
    return this.list().filter((f) => f.name.toLowerCase().includes(query))
  })

  protected readonly summary = computed(() => {
    const ready = this.list().filter((f) => f.state === 'ready').length
    return `${ready} of ${this.list().length} files ready.`
  })

  constructor() {
    // Browser only: the server renders the files as they are.
    afterNextRender(() => this.index())
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer))
  }

  protected add(added: File[]): void {
    this.list.update((list) => [
      ...added.map((file) => ({ id: `new-${++this.count}`, name: file.name, size: file.size, addedBy: currentUser, state: 'indexing' as const, progress: 0 })),
      ...list,
    ])
    this.picked.set([])
    this.index()
  }

  protected retry(id: string): void {
    this.list.update((list) => list.map((f) => (f.id === id ? { ...f, state: 'indexing', progress: 0, error: undefined } : f)))
    this.index()
  }

  protected confirm(file: KnowledgeFile): void {
    this.doomed.set(file)
    this.dialog
      .open(this.template())
      .afterClosed()
      .subscribe(({ reason }) => {
        if (reason !== 'action') return
        this.list.update((list) => list.filter((f) => f.id !== file.id))
        // The delete button is gone: keep the focus on the list.
        this.heading().nativeElement.focus()
      })
  }

  private index(): void {
    this.timer ??= setInterval(() => {
      this.list.update((list) =>
        list.map((f) => {
          if (f.state !== 'indexing') return f
          const progress = Math.min(100, f.progress + 10)
          return { ...f, progress, state: progress === 100 ? 'ready' : 'indexing' }
        }),
      )
      if (this.list().every((f) => f.state !== 'indexing')) {
        clearInterval(this.timer)
        this.timer = undefined
      }
    }, 400)
  }
}
