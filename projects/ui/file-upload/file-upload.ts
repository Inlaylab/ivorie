import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { isPlatformBrowser } from '@angular/common'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment'
import { acceptsFile, cn } from '@inlaylab/ivorie/core'
import { IvIcon } from '@inlaylab/ivorie/icon'
import { IvProgress } from '@inlaylab/ivorie/progress'

/** Why a file was turned away: its type is not in `accept`, it is over `maxSize`, or it is past `maxFiles`. */
export type FileUploadRejectReason = 'type' | 'size' | 'count'

/** A file the checks turned away. `(rejected)` emits these, one array per pick or drop. */
export interface FileUploadRejection {
  file: File
  reason: FileUploadRejectReason
}

/** Bytes as people read them, base 1024: `512 B`, `2 KB`, `2.5 MB`. */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024
    i++
  }
  return `${Math.round(bytes * 10) / 10} ${units[i]}`
}

const optionalNumber = (v: unknown): number | undefined => (v == null || v === '' ? undefined : numberAttribute(v))

/**
 * Picks files by click, keyboard or drop, checks them, and keeps them as its value (`File[]`).
 * It never uploads: the app sends each file and passes its progress back in.
 */
@Component({
  selector: 'iv-file-upload',
  exportAs: 'ivFileUpload',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => IvFileUpload), multi: true }],
  host: {
    'data-slot': 'file-upload',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content /><input
      #picker
      type="file"
      hidden
      tabindex="-1"
      aria-hidden="true"
      [multiple]="multiple()"
      [disabled]="isDisabled()"
      [attr.accept]="accept() ?? null"
      (change)="onPick(picker)"
    /><div aria-live="polite" class="sr-only">{{ message() }}</div>`,
})
export class IvFileUpload implements ControlValueAccessor {
  readonly valueInput = input<File[]>([], { alias: 'value' })
  /** File types to take, as on `<input type="file">`: `image/*,.pdf`. */
  readonly accept = input<string>()
  /** Largest file in bytes. */
  readonly maxSize = input<number | undefined, unknown>(undefined, { transform: optionalNumber })
  /** Most files in the value. Only used with `multiple`. */
  readonly maxFiles = input<number | undefined, unknown>(undefined, { transform: optionalNumber })
  /** Off: a new file replaces the one there. */
  readonly multiple = input(true, { transform: booleanAttribute })
  /** Upload progress per file, 0 to 100, set by the app. Below 100 the file shows a bar. */
  readonly progress = input<ReadonlyMap<File, number>>(new Map())
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly class = input('')

  readonly valueChange = output<File[]>()
  /** Picked or dropped files that failed a check. */
  readonly rejected = output<FileUploadRejection[]>()

  readonly value = linkedSignal(() => this.valueInput() ?? [])
  /** Rejections from the last pick or drop, shown in the list until the next one. */
  readonly rejections = signal<FileUploadRejection[]>([])
  private readonly formDisabled = signal(false)
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled())
  protected readonly message = signal('')

  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker')
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID))
  private readonly urls = new Map<File, string>()

  protected readonly classes = computed(() => cn('cn-file-upload flex w-full min-w-0 flex-col', this.class()))

  private onChange = (_: File[]) => {}
  onTouched = () => {}

  constructor() {
    // Free the preview of every file that left the value.
    effect(() => {
      const files = new Set(this.value())
      for (const [file, url] of this.urls) if (!files.has(file)) this.revoke(file, url)
    })
    inject(DestroyRef).onDestroy(() => this.urls.forEach((url, file) => this.revoke(file, url)))
  }

  /** Checks `files` and adds the ones that pass. Without `multiple`, the last one replaces the value. */
  addFiles(files: Iterable<File>): void {
    if (this.isDisabled()) return
    const multiple = this.multiple()
    const max = this.maxSize()
    const room = (this.maxFiles() ?? Infinity) - this.value().length
    const taken: File[] = []
    const turned: FileUploadRejection[] = []
    for (const file of files) {
      const reason: FileUploadRejectReason | null = !acceptsFile(this.accept(), file)
        ? 'type'
        : max != null && file.size > max
          ? 'size'
          : multiple && taken.length >= room
            ? 'count'
            : null
      if (reason) turned.push({ file, reason })
      else taken.push(file)
    }
    const added = multiple ? taken : taken.slice(-1)
    this.rejections.set(turned)
    if (turned.length) this.rejected.emit(turned)
    if (added.length) this.set(multiple ? [...this.value(), ...added] : added)
    this.message.set(
      [
        added.length ? `Added ${added.map((f) => f.name).join(', ')}.` : '',
        turned.length ? `Rejected ${turned.map((r) => r.file.name).join(', ')}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    )
  }

  remove(file: File): void {
    if (this.isDisabled()) return
    this.set(this.value().filter((f) => f !== file))
    this.message.set(`Removed ${file.name}.`)
  }

  /** Hides a rejected file from the list. */
  dismiss(rejection: FileUploadRejection): void {
    this.rejections.update((list) => list.filter((r) => r !== rejection))
  }

  openFilePicker(): void {
    if (!this.isDisabled()) this.picker().nativeElement.click()
  }

  /** An object URL for an image file, made once and revoked when the file leaves. `null` on the server. */
  preview(file: File): string | null {
    if (!this.browser || !file.type.startsWith('image/')) return null
    let url = this.urls.get(file)
    if (!url) this.urls.set(file, (url = URL.createObjectURL(file)))
    return url
  }

  protected onPick(picker: HTMLInputElement): void {
    this.addFiles(picker.files ?? [])
    // Picking the same file again must fire change.
    picker.value = ''
  }

  private set(files: File[]): void {
    this.value.set(files)
    this.onChange(files)
    this.valueChange.emit(files)
  }

  private revoke(file: File, url: string): void {
    URL.revokeObjectURL(url)
    this.urls.delete(file)
  }

  writeValue(value: File[] | null) { this.value.set(value ?? []) }
  registerOnChange(fn: (_: File[]) => void) { this.onChange = fn }
  registerOnTouched(fn: () => void) { this.onTouched = fn }
  setDisabledState(isDisabled: boolean) { this.formDisabled.set(isDisabled) }
}

/** The area to click or drop files on. A button: Enter and Space open the file picker too. */
@Component({
  selector: 'iv-file-upload-dropzone',
  host: {
    'data-slot': 'file-upload-dropzone',
    role: 'button',
    '[attr.tabindex]': 'root.isDisabled() ? -1 : 0',
    '[attr.aria-disabled]': 'root.isDisabled() || null',
    '[attr.data-disabled]': 'root.isDisabled() ? "" : null',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[class]': 'classes()',
    '(click)': 'root.openFilePicker()',
    '(keydown.enter)': 'onKey($event)',
    '(keydown.space)': 'onKey($event)',
    '(blur)': 'root.onTouched()',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
})
export class IvFileUploadDropzone {
  readonly class = input('')

  protected readonly root = inject(IvFileUpload)
  protected readonly dragging = signal(false)
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  protected readonly classes = computed(() =>
    cn(
      'cn-file-upload-dropzone flex cursor-pointer flex-col items-center justify-center text-center outline-none data-disabled:cursor-not-allowed',
      this.class(),
    ),
  )

  protected onKey(event: Event): void {
    event.preventDefault()
    this.root.openFilePicker()
  }

  protected onDragOver(event: DragEvent): void {
    if (this.root.isDisabled() || !event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    this.dragging.set(true)
  }

  protected onDragLeave(event: DragEvent): void {
    // Moving between children fires dragleave too: only leaving the zone counts.
    if (!this.el.contains(event.relatedTarget as Node | null)) this.dragging.set(false)
  }

  protected onDrop(event: DragEvent): void {
    if (!event.dataTransfer?.files.length) return
    event.preventDefault()
    this.dragging.set(false)
    this.root.addFiles(event.dataTransfer.files)
  }
}

const REASONS: Record<FileUploadRejectReason, (root: IvFileUpload) => string> = {
  type: () => 'File type not accepted',
  size: (root) => `Larger than ${formatFileSize(root.maxSize()!)}`,
  count: (root) => `More than ${root.maxFiles()} files`,
}

/** The files: preview or icon, name, size, progress and a remove button. Rejected files say why. Empty, it hides. */
@Component({
  selector: 'iv-file-upload-list',
  imports: [IV_ATTACHMENT_IMPORTS, IvIcon, IvProgress],
  host: {
    'data-slot': 'file-upload-list',
    role: 'list',
    '[hidden]': '!root.value().length && !root.rejections().length',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (file of root.value(); track file) {
      @let p = root.progress().get(file);
      <iv-attachment role="listitem" class="w-full" [state]="p != null && p < 100 ? 'uploading' : 'done'">
        @if (root.preview(file); as src) {
          <iv-attachment-media variant="image"><img [src]="src" alt="" /></iv-attachment-media>
        } @else {
          <iv-attachment-media><svg ivIcon="paperclip"></svg></iv-attachment-media>
        }
        <iv-attachment-content>
          <iv-attachment-title>{{ file.name }}</iv-attachment-title>
          <iv-attachment-description>{{ size(file.size) }}</iv-attachment-description>
          @if (p != null && p < 100) {
            <iv-progress class="cn-file-upload-progress" [value]="p" [attr.aria-label]="'Uploading ' + file.name" />
          }
        </iv-attachment-content>
        <iv-attachment-actions>
          <button ivAttachmentAction [disabled]="root.isDisabled()" [attr.aria-label]="'Remove ' + file.name" (click)="root.remove(file)">
            <svg ivIcon="x"></svg>
          </button>
        </iv-attachment-actions>
      </iv-attachment>
    }
    @for (r of root.rejections(); track r) {
      <iv-attachment role="listitem" class="w-full" state="error">
        <iv-attachment-media><svg ivIcon="circle-alert"></svg></iv-attachment-media>
        <iv-attachment-content>
          <iv-attachment-title>{{ r.file.name }}</iv-attachment-title>
          <iv-attachment-description>{{ reason(r) }}</iv-attachment-description>
        </iv-attachment-content>
        <iv-attachment-actions>
          <button ivAttachmentAction [attr.aria-label]="'Dismiss ' + r.file.name" (click)="root.dismiss(r)">
            <svg ivIcon="x"></svg>
          </button>
        </iv-attachment-actions>
      </iv-attachment>
    }
  `,
})
export class IvFileUploadList {
  readonly class = input('')

  protected readonly root = inject(IvFileUpload)
  protected readonly size = formatFileSize
  protected readonly classes = computed(() => cn('cn-file-upload-list flex min-w-0 flex-col', this.class()))

  protected reason(r: FileUploadRejection): string {
    return REASONS[r.reason](this.root)
  }
}

export const IV_FILE_UPLOAD_IMPORTS = [IvFileUpload, IvFileUploadDropzone, IvFileUploadList] as const
