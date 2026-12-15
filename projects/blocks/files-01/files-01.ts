import { DatePipe } from '@angular/common'
import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core'
import { IvActionBar } from '@inlaylab/ivorie/action-bar'
import { IV_BREADCRUMB_IMPORTS } from '@inlaylab/ivorie/breadcrumb'
import { IvButton } from '@inlaylab/ivorie/button'
import { IvCheckbox } from '@inlaylab/ivorie/checkbox'
import { IvIcon, IconNode } from '@inlaylab/ivorie/icon'
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select'
import { IvTree, IvTreeNode } from '@inlaylab/ivorie/tree'
import { Folder, files, folders } from './data'

export const meta = {
  title: 'Files 01',
  description: 'A file browser: a folder tree, breadcrumb, a grid of files with selection and move to folder.',
  category: 'files',
  tags: ['tree', 'breadcrumb', 'selection'],
}

// Lucide shapes (ISC), the two Ivorie does not ship.
const FOLDER: IconNode = [
  ['path', { d: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z' }],
]
const FILE: IconNode = [
  ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
  ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
]

const children = (parent: string) => folders.filter((f) => f.parent === parent)

const node = (folder: Folder): IvTreeNode => ({
  value: folder.id,
  label: folder.name,
  icon: FOLDER,
  children: children(folder.id).map(node),
})

/** The folder and its parents, root first. */
function trail(id: string): Folder[] {
  const folder = folders.find((f) => f.id === id)!
  return folder.parent ? [...trail(folder.parent), folder] : [folder]
}

/** The file browser. Replace the data and move the files on your server in `move`. */
@Component({
  selector: 'app-files-01',
  imports: [DatePipe, IvActionBar, IV_BREADCRUMB_IMPORTS, IvButton, IvCheckbox, IvIcon, IV_NATIVE_SELECT_IMPORTS, IvTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block w-full p-4 md:p-6' },
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <header>
        <h1 class="text-xl font-semibold">Files</h1>
        <p class="text-muted-foreground text-sm">Config, prompts and logs of the Acme workspace.</p>
      </header>
      <div class="grid grid-cols-1 gap-4 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Folders" class="min-w-0 rounded-lg border p-2">
          <iv-tree aria-label="Folders" [nodes]="nodes" [value]="selectedFolder()" (valueChange)="$event[0] && open($event[0])" [(expanded)]="expanded" />
        </nav>
        <div class="flex min-w-0 flex-col gap-3">
          <nav ivBreadcrumb>
            <ol ivBreadcrumbList>
              @for (folder of path(); track folder.id; let first = $first, last = $last) {
                @if (!first) {
                  <li ivBreadcrumbSeparator></li>
                }
                <li ivBreadcrumbItem>
                  @if (last) {
                    <span ivBreadcrumbPage>{{ folder.name }}</span>
                  } @else {
                    <button ivButton variant="link" size="sm" type="button" class="px-1 pointer-coarse:min-h-11" (click)="open(folder.id)">{{ folder.name }}</button>
                  }
                </li>
              }
            </ol>
          </nav>
          <p #result role="status" tabindex="-1" class="text-muted-foreground text-sm">{{ message() }}</p>
          @if (subfolders().length || shown().length) {
            <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-3">
              @for (folder of subfolders(); track folder.id) {
                <li>
                  <button
                    type="button"
                    class="bg-card hover:bg-muted flex h-full min-h-20 w-full flex-col items-start gap-2 rounded-lg border p-3 text-start"
                    [attr.aria-label]="'Open folder ' + folder.name"
                    (click)="open(folder.id)"
                  >
                    <svg [ivIcon]="folderIcon" class="text-muted-foreground size-5"></svg>
                    <span class="text-sm font-medium">{{ folder.name }}</span>
                  </button>
                </li>
              }
              @for (file of shown(); track file.id) {
                <li data-testid="file">
                  <label
                    class="bg-card has-aria-checked:bg-muted has-aria-checked:border-ring flex h-full min-h-20 cursor-pointer flex-col gap-2 rounded-lg border p-3"
                  >
                    <span class="flex items-start justify-between gap-2">
                      <svg [ivIcon]="fileIcon" class="text-muted-foreground size-5"></svg>
                      <iv-checkbox [aria-label]="'Select ' + file.name" [checked]="picked().has(file.id)" (checkedChange)="toggle(file.id)" />
                    </span>
                    <span class="text-sm font-medium wrap-anywhere">{{ file.name }}</span>
                    <span class="text-muted-foreground text-xs">{{ file.size }}, {{ file.modified | date: 'MMM d' }}</span>
                  </label>
                </li>
              }
            </ul>
          } @else {
            <p class="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">This folder is empty.</p>
          }
          <iv-action-bar [count]="picked().size" (cleared)="clear()">
            <iv-native-select size="sm">
              <select ivNativeSelect aria-label="Move selected files to" (change)="move($any($event.target).value)">
                <option ivNativeSelectOption value="">Move to</option>
                @for (folder of targets(); track folder.id) {
                  <option ivNativeSelectOption [value]="folder.id">{{ folder.name }}</option>
                }
              </select>
            </iv-native-select>
          </iv-action-bar>
        </div>
      </div>
    </div>
  `,
})
export class Files01 {
  protected readonly folderIcon = FOLDER
  protected readonly fileIcon = FILE
  protected readonly nodes = [node(folders[0])]
  private readonly all = signal(files)
  private readonly current = signal(folders[0].id)
  protected readonly selectedFolder = computed(() => [this.current()])
  protected readonly expanded = signal([folders[0].id])
  protected readonly picked = signal<ReadonlySet<string>>(new Set())
  protected readonly message = signal('')

  protected readonly path = computed(() => trail(this.current()))
  protected readonly subfolders = computed(() => children(this.current()))
  protected readonly shown = computed(() => this.all().filter((f) => f.folder === this.current()))
  protected readonly targets = computed(() => folders.filter((f) => f.id !== this.current()))

  private readonly result = viewChild.required<ElementRef<HTMLElement>>('result')

  protected open(id: string): void {
    if (id === this.current()) return
    this.current.set(id)
    this.clear()
    this.message.set('')
    // Open the tree down to the folder, so the tree shows where you are.
    const parents = trail(id).slice(0, -1).map((f) => f.id)
    this.expanded.update((open) => [...new Set([...open, ...parents])])
  }

  protected toggle(id: string): void {
    this.picked.update((picked) => {
      const next = new Set(picked)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  protected clear(): void {
    this.picked.set(new Set())
  }

  protected move(to: string): void {
    const picked = this.picked()
    if (!to || !picked.size) return
    this.all.update((all) => all.map((f) => (picked.has(f.id) ? { ...f, folder: to } : f)))
    const name = folders.find((f) => f.id === to)!.name
    this.message.set(`Moved ${picked.size} ${picked.size === 1 ? 'file' : 'files'} to ${name}.`)
    this.clear()
    this.result().nativeElement.focus()
  }
}
