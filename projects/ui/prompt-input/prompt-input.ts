import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment'
import { ButtonVariants, buttonVariants } from '@inlaylab/ivorie/button'
import { acceptsFile, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'

/** The chat's state, as AI SDKs name it: ready, waiting for the reply, receiving it, or failed. */
export type PromptInputStatus = 'ready' | 'submitted' | 'streaming' | 'error'

/** What `(send)` carries. */
export interface PromptInputMessage {
  text: string
  files: File[]
}

// Moved to core so file-upload shares it; re-exported here for existing imports.
export { acceptsFile } from '@inlaylab/ivorie/core'

/**
 * The box where the reader writes to a model: a field that grows, attachments by paste, drop or picker,
 * and a toolbar for a model or mode picker. Send turns into Stop while a reply is on its way.
 */
@Component({
  selector: 'form[ivPromptInput]',
  exportAs: 'ivPromptInput',
  host: {
    'data-slot': 'prompt-input',
    '[attr.data-status]': 'status()',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.aria-busy]': 'busy()',
    '[class]': 'classes()',
    '(submit)': 'onSubmit($event)',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content /><input
      #picker
      type="file"
      hidden
      tabindex="-1"
      aria-hidden="true"
      [multiple]="multiple()"
      [attr.accept]="accept() ?? null"
      (change)="onPick(picker)"
    />`,
})
export class IvPromptInput {
  /** The text. Two-way bindable. */
  readonly value = model('')
  /** The attached files. Two-way bindable. */
  readonly files = model<File[]>([])
  readonly status = input<PromptInputStatus>('ready')
  /** File types to take, as on `<input type="file">`: `image/*,.pdf`. */
  readonly accept = input<string>()
  readonly multiple = input(true, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly class = input('')

  /** The reader sent the text and files. The box clears itself. */
  readonly send = output<PromptInputMessage>()
  /** The reader pressed Stop while a reply was on its way. */
  readonly stop = output<void>()
  /** Dropped or pasted files that `accept` turned away. */
  readonly rejected = output<File[]>()

  /** A reply is on its way: Send becomes Stop. */
  readonly busy = computed(() => this.status() === 'submitted' || this.status() === 'streaming')
  readonly canSend = computed(() => !this.disabled() && !this.busy() && (this.value().trim() !== '' || this.files().length > 0))
  protected readonly dragging = signal(false)
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker')
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef).nativeElement

  protected readonly classes = computed(() => cn('cn-prompt-input group/prompt-input relative flex w-full min-w-0 flex-col', this.class()))

  /** Sends, or stops while busy. Enter and the submit button call this. */
  submit(): void {
    if (this.busy()) return this.stop.emit()
    if (!this.canSend()) return
    this.send.emit({ text: this.value(), files: this.files() })
    this.value.set('')
    this.files.set([])
  }

  /** Adds files that match `accept`; with `multiple` off, the last one replaces the rest. */
  addFiles(files: Iterable<File>): void {
    const all = [...files]
    const taken = all.filter((f) => acceptsFile(this.accept(), f))
    const turned = all.filter((f) => !taken.includes(f))
    if (turned.length) this.rejected.emit(turned)
    if (!taken.length || this.disabled()) return
    this.files.update((current) => (this.multiple() ? [...current, ...taken] : taken.slice(-1)))
  }

  removeFile(file: File): void {
    this.files.update((current) => current.filter((f) => f !== file))
  }

  openFilePicker(): void {
    this.picker().nativeElement.click()
  }

  protected onPick(picker: HTMLInputElement): void {
    this.addFiles(picker.files ?? [])
    // Picking the same file again must fire change.
    picker.value = ''
  }

  protected onSubmit(event: SubmitEvent): void {
    event.preventDefault()
    this.submit()
  }

  protected onDragOver(event: DragEvent): void {
    if (this.disabled() || !event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    this.dragging.set(true)
  }

  protected onDragLeave(event: DragEvent): void {
    // Moving between children fires dragleave too: only leaving the form counts.
    if (!this.form.contains(event.relatedTarget as Node | null)) this.dragging.set(false)
  }

  protected onDrop(event: DragEvent): void {
    if (!event.dataTransfer?.files.length) return
    event.preventDefault()
    this.dragging.set(false)
    this.addFiles(event.dataTransfer.files)
  }
}

/** The field. Grows with its text up to a max height. Enter sends; Shift+Enter starts a new line. */
@Directive({
  selector: 'textarea[ivPromptInputTextarea]',
  host: {
    'data-slot': 'prompt-input-textarea',
    rows: '1',
    '[attr.aria-label]': 'ariaLabel()',
    '[value]': 'root.value()',
    '[disabled]': 'root.disabled()',
    '[class]': 'classes()',
    '(input)': 'root.value.set(el.value)',
    '(keydown)': 'onKeydown($event)',
    '(paste)': 'onPaste($event)',
  },
})
export class IvPromptInputTextarea {
  readonly ariaLabel = input('Message', { alias: 'aria-label' })
  readonly class = input('')

  protected readonly root = inject(IvPromptInput)
  protected readonly el = inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement
  protected readonly classes = computed(() =>
    cn(
      'cn-prompt-input-textarea field-sizing-content max-h-48 min-h-16 w-full min-w-0 resize-none bg-transparent outline-none disabled:cursor-not-allowed',
      this.class(),
    ),
  )

  protected onKeydown(event: KeyboardEvent): void {
    // Enter that confirms an IME composition (Japanese, Chinese) is not a send.
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    if (!this.root.busy()) this.root.submit()
  }

  protected onPaste(event: ClipboardEvent): void {
    const files = [...(event.clipboardData?.files ?? [])]
    if (!files.length) return
    event.preventDefault()
    this.root.addFiles(files)
  }
}

/** The attached files, with a remove button each. Images show a preview. Empty, it takes no space. */
@Component({
  selector: 'iv-prompt-input-attachments',
  imports: [IV_ATTACHMENT_IMPORTS, IvIcon],
  host: {
    'data-slot': 'prompt-input-attachments',
    '[hidden]': '!root.files().length',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iv-attachment-group class="gap-2">
    @for (file of root.files(); track file) {
      <iv-attachment size="sm">
        @if (preview(file); as src) {
          <iv-attachment-media variant="image"><img [src]="src" alt="" /></iv-attachment-media>
        } @else {
          <iv-attachment-media><svg ivIcon="paperclip"></svg></iv-attachment-media>
        }
        <iv-attachment-content><iv-attachment-title>{{ file.name }}</iv-attachment-title></iv-attachment-content>
        <iv-attachment-actions>
          <button ivAttachmentAction [attr.aria-label]="'Remove ' + file.name" (click)="root.removeFile(file)">
            <svg ivIcon="x"></svg>
          </button>
        </iv-attachment-actions>
      </iv-attachment>
    }
  </iv-attachment-group>`,
})
export class IvPromptInputAttachments {
  readonly class = input('')

  protected readonly root = inject(IvPromptInput)
  private readonly urls = new Map<File, string>()
  protected readonly classes = computed(() => cn('cn-prompt-input-attachments min-w-0', this.class()))

  constructor() {
    // Free the preview of every file that left the list.
    effect(() => {
      const files = new Set(this.root.files())
      for (const [file, url] of this.urls) if (!files.has(file)) this.revoke(file, url)
    })
    inject(DestroyRef).onDestroy(() => this.urls.forEach((url, file) => this.revoke(file, url)))
  }

  protected preview(file: File): string | null {
    if (!file.type.startsWith('image/')) return null
    let url = this.urls.get(file)
    if (!url) this.urls.set(file, (url = URL.createObjectURL(file)))
    return url
  }

  private revoke(file: File, url: string): void {
    URL.revokeObjectURL(url)
    this.urls.delete(file)
  }
}

/** The row under the field: tools on the start side, the submit button on the end side. */
@Component({
  selector: 'iv-prompt-input-toolbar',
  host: { 'data-slot': 'prompt-input-toolbar', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvPromptInputToolbar {
  readonly class = input('')

  protected readonly classes = computed(() => cn('cn-prompt-input-toolbar flex min-w-0 items-center justify-between', this.class()))
}

/** Holds the attach button, a model picker, a mode selector. */
@Component({
  selector: 'iv-prompt-input-tools',
  host: { 'data-slot': 'prompt-input-tools', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvPromptInputTools {
  readonly class = input('')

  protected readonly classes = computed(() => cn('flex min-w-0 items-center gap-1', this.class()))
}

/** Opens the file picker. A paperclip unless you give it content. */
@Component({
  selector: 'button[ivPromptInputAttach]',
  imports: [IvIcon],
  host: {
    type: 'button',
    'data-slot': 'prompt-input-attach',
    '[attr.aria-label]': 'ariaLabel()',
    '[disabled]': 'root.disabled()',
    '[class]': 'classes()',
    '(click)': 'root.openFilePicker()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content><svg ivIcon="paperclip"></svg></ng-content>`,
})
export class IvPromptInputAttach {
  readonly ariaLabel = input('Add files', { alias: 'aria-label' })
  readonly variant = input<ButtonVariants['variant']>('ghost')
  readonly size = input<ButtonVariants['size']>('icon-sm')
  readonly class = input('')

  protected readonly root = inject(IvPromptInput)
  protected readonly classes = computed(() => cn(buttonVariants({ variant: this.variant(), size: this.size() }), this.class()))
}

/** Send, or Stop while a reply is on its way. Disabled until there is something to send. */
@Component({
  selector: 'button[ivPromptInputSubmit]',
  imports: [IvIcon],
  host: {
    type: 'submit',
    'data-slot': 'prompt-input-submit',
    '[attr.aria-label]': 'root.busy() ? "Stop" : "Send"',
    '[disabled]': '!root.busy() && !root.canSend()',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content>
    @if (root.busy()) {
      <span aria-hidden="true" class="size-2.5 rounded-[2px] bg-current"></span>
    } @else {
      <svg ivIcon="arrow-up"></svg>
    }
  </ng-content>`,
})
export class IvPromptInputSubmit {
  readonly variant = input<ButtonVariants['variant']>('default')
  readonly size = input<ButtonVariants['size']>('icon-sm')
  readonly class = input('')

  protected readonly root = inject(IvPromptInput)
  protected readonly classes = computed(() => cn(buttonVariants({ variant: this.variant(), size: this.size() }), this.class()))
}

export const IV_PROMPT_INPUT_IMPORTS = [
  IvPromptInput,
  IvPromptInputTextarea,
  IvPromptInputAttachments,
  IvPromptInputToolbar,
  IvPromptInputTools,
  IvPromptInputAttach,
  IvPromptInputSubmit,
] as const
