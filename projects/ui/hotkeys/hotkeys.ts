import { DOCUMENT, isPlatformBrowser } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  PLATFORM_ID,
  Signal,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core'
import { cn } from '@inlaylab/ivorie/core'
import { IvDialog, IvDialogBody, IvDialogHeader, IvDialogRef, IvDialogTitle } from '@inlaylab/ivorie/dialog'
import { IV_KBD_IMPORTS } from '@inlaylab/ivorie/kbd'

export interface IvHotkeyOptions {
  /** Shown in the shortcuts dialog. A shortcut without one is not listed. */
  description?: string
  /** The shortcut works only while this scope is active (`activate`). Its name heads its group in the dialog. */
  scope?: string
  /** Also run while the person types in a field. */
  inInputs?: boolean
}

export interface IvShortcut extends IvHotkeyOptions {
  combo: string
  /** Return `false` to leave the key alone: the next match or the browser gets it. */
  handler: (event: KeyboardEvent) => unknown
}

interface Step {
  key: string
  mod: boolean
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

const SEQUENCE_MS = 1000
const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
/** Elements the browser already clicks on Enter or Space. */
const ACTIVATABLE = 'button, a[href], summary, [role="button"], [role="menuitem"], [role="option"]'
const ALIASES: Record<string, string> = {
  esc: 'escape',
  plus: '+',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
}

/** `mod+shift+k` is one step. `g i` is two. */
function parseCombo(combo: string): Step[] {
  return combo
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((part) => {
      const names = part === '+' ? ['+'] : part.split('+')
      const last = names.pop()!
      const has = (...mods: string[]) => mods.some((mod) => names.includes(mod))
      return {
        key: ALIASES[last] ?? last,
        mod: has('mod'),
        ctrl: has('ctrl'),
        meta: has('meta', 'cmd'),
        alt: has('alt', 'option'),
        shift: has('shift'),
      }
    })
}

function matches(step: Step, event: KeyboardEvent, mac: boolean): boolean {
  if (
    event.ctrlKey !== (step.ctrl || (step.mod && !mac)) ||
    event.metaKey !== (step.meta || (step.mod && mac)) ||
    event.altKey !== step.alt
  ) {
    return false
  }
  let key = event.key === ' ' ? 'space' : event.key.toLowerCase()
  // Alt changes the typed character (Option+N is a tilde on a Mac), so read the physical key.
  if (event.altKey) key = /^(?:Key|Digit)(.)$/.exec(event.code)?.[1].toLowerCase() ?? key
  if (key !== step.key) return false
  // A symbol already says what Shift did: "?" needs Shift on one layout and not on another.
  return event.shiftKey === step.shift || (!step.shift && key.length === 1 && !/\p{L}/u.test(key))
}

type Entry = IvShortcut & { steps: Step[] }

/** Keyboard shortcuts for the whole app, behind one keydown listener. */
@Injectable({ providedIn: 'root' })
export class IvHotkeys {
  private readonly entries = signal<readonly Entry[]>([])
  private readonly scopes = signal<readonly string[]>([])
  private pressed: { event: KeyboardEvent; editable: boolean }[] = []
  private last = 0
  private apple = false
  private readonly isMac = signal(false)

  /** True on Apple devices, from the first render on. The server and hydration see false. */
  readonly mac = this.isMac.asReadonly()
  private readonly live = computed(() => this.entries().filter((e) => !e.scope || this.scopes().includes(e.scope)))
  /** The shortcuts that can run now: global ones and those of active scopes. */
  readonly shortcuts: Signal<readonly IvShortcut[]> = this.live

  constructor() {
    const doc = inject(DOCUMENT)
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return
    this.apple = /Mac|iPhone|iPad|iPod/.test(doc.defaultView!.navigator.userAgent)
    afterNextRender(() => this.isMac.set(this.apple))
    const listener = (event: KeyboardEvent) => this.keydown(event)
    doc.addEventListener('keydown', listener)
    inject(DestroyRef).onDestroy(() => doc.removeEventListener('keydown', listener))
  }

  /** Registers a shortcut such as `mod+k`, `?` or `g i`. Returns its remover. */
  add(combo: string, handler: IvShortcut['handler'], options: IvHotkeyOptions = {}): () => void {
    const entry: Entry = { ...options, combo, handler, steps: parseCombo(combo) }
    this.entries.update((all) => [...all, entry])
    return () => this.entries.update((all) => all.filter((e) => e !== entry))
  }

  /** Turns a scope on. Returns the function that turns it off again. */
  activate(scope: string): () => void {
    this.scopes.update((all) => [...all, scope])
    let done = false
    return () => {
      if (done) return
      done = true
      // One activation less: another part may still hold the same scope.
      this.scopes.update((all) => all.filter((_, i) => i !== all.indexOf(scope)))
    }
  }

  private keydown(event: KeyboardEvent): void {
    const { key } = event
    if (event.defaultPrevented || event.isComposing || event.repeat) return
    if (key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta') return
    const target = event.composedPath()[0] as Partial<Element>
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey
    if (plain && (key === 'Enter' || key === ' ') && target.closest?.(ACTIVATABLE)) return

    if (Date.now() - this.last > SEQUENCE_MS) this.pressed = []
    this.last = Date.now()
    this.pressed = [...this.pressed.slice(-3), { event, editable: !!target.closest?.(EDITABLE) }]

    const fits = (entry: Entry) => {
      const from = this.pressed.length - entry.steps.length
      return (
        from >= 0 &&
        entry.steps.every((step, i) => {
          const pressed = this.pressed[from + i]
          return (entry.inInputs || !pressed.editable) && matches(step, pressed.event, this.apple)
        })
      )
    }
    // Longest sequence first, then a scoped shortcut over a global one, then the latest added.
    const found = this.live()
      .filter(fits)
      .reverse()
      .sort((a, b) => b.steps.length - a.steps.length || Number(!!b.scope) - Number(!!a.scope))
    for (const entry of found) {
      if (entry.handler(event) === false) continue
      event.preventDefault()
      this.pressed = []
      return
    }
  }
}

/**
 * A shortcut for its element: it focuses a field and clicks anything else. While a modal dialog is open,
 * only elements inside it answer.
 */
@Directive({
  selector: '[ivHotkey]',
  host: { '[attr.aria-keyshortcuts]': 'ariaKeys()' },
})
export class IvHotkey {
  readonly combo = input.required<string>({ alias: 'ivHotkey' })
  readonly description = input<string | undefined>(undefined, { alias: 'hotkeyDescription' })
  readonly scope = input<string | undefined>(undefined, { alias: 'hotkeyScope' })
  readonly inInputs = input(false, { alias: 'hotkeyInInputs', transform: booleanAttribute })

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly hotkeys = inject(IvHotkeys)

  /** ARIA can name one chord, not a sequence. */
  protected readonly ariaKeys = computed(() => {
    const [step, next] = parseCombo(this.combo())
    if (next) return null
    const mac = this.hotkeys.mac()
    return [
      (step.ctrl || (step.mod && !mac)) && 'Control',
      (step.meta || (step.mod && mac)) && 'Meta',
      step.alt && 'Alt',
      step.shift && 'Shift',
      step.key.replace(/^arrow(.)/, (_, c: string) => 'Arrow' + c.toUpperCase()).replace(/^./, (c) => c.toUpperCase()),
    ]
      .filter(Boolean)
      .join('+')
  })

  constructor() {
    effect((onCleanup) => {
      const options = { description: this.description(), scope: this.scope(), inInputs: this.inInputs() }
      onCleanup(this.hotkeys.add(this.combo(), () => this.run(), options))
    })
  }

  private run(): boolean {
    const element = this.element
    if (element.matches(':disabled, [aria-disabled="true"]')) return false
    const modals = element.ownerDocument.querySelectorAll('[aria-modal="true"]')
    if (modals.length && !modals[modals.length - 1].contains(element)) return false
    if (element.matches(EDITABLE)) element.focus()
    else element.click()
    return true
  }
}

interface Key {
  text: string
  /** What a screen reader says instead of a symbol. */
  spoken?: string
}

const ARROWS: Record<string, Key> = {
  arrowup: { text: '↑', spoken: 'Up arrow' },
  arrowdown: { text: '↓', spoken: 'Down arrow' },
  arrowleft: { text: '←', spoken: 'Left arrow' },
  arrowright: { text: '→', spoken: 'Right arrow' },
}

function keyCaps(step: Step, mac: boolean): Key[] {
  const ctrl = step.ctrl || (step.mod && !mac)
  const meta = step.meta || (step.mod && mac)
  // Apple writes modifiers in this order: Control, Option, Shift, Command.
  const modifiers: (Key | false)[] = [
    ctrl && (mac ? { text: '⌃', spoken: 'Control' } : { text: 'Ctrl' }),
    step.alt && (mac ? { text: '⌥', spoken: 'Option' } : { text: 'Alt' }),
    step.shift && (mac ? { text: '⇧', spoken: 'Shift' } : { text: 'Shift' }),
    meta && (mac ? { text: '⌘', spoken: 'Command' } : { text: 'Meta' }),
  ]
  const { key } = step
  const last = ARROWS[key] ?? { text: key === 'escape' ? 'Esc' : key.replace(/^./, (c) => c.toUpperCase()) }
  return [...modifiers.filter((m) => !!m), last]
}

/** The keys of a combo, as this platform writes them. */
@Component({
  selector: 'iv-hotkey-keys',
  imports: [IV_KBD_IMPORTS],
  host: { 'data-slot': 'hotkey-keys', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (step of steps(); track $index) {
      @if ($index) {
        <span class="cn-hotkey-keys-then">{{ thenLabel() }}</span>
      }
      <kbd ivKbdGroup>
        @for (key of step; track $index) {
          <kbd ivKbd>
            @if (key.spoken) {
              <span aria-hidden="true">{{ key.text }}</span>
              <span class="sr-only">{{ key.spoken }}</span>
            } @else {
              {{ key.text }}
            }
          </kbd>
        }
      </kbd>
    }
  `,
})
export class IvHotkeyKeys {
  readonly combo = input.required<string>()
  /** The word between the keys of a sequence. */
  readonly thenLabel = input('then')
  readonly class = input('')

  private readonly hotkeys = inject(IvHotkeys)
  protected readonly steps = computed(() => parseCombo(this.combo()).map((step) => keyCaps(step, this.hotkeys.mac())))
  protected readonly classes = computed(() => cn('cn-hotkey-keys inline-flex items-center', this.class()))
}

/** Place it once. It opens a dialog that lists the described shortcuts, by default with `?`. */
@Component({
  selector: 'iv-hotkeys-dialog',
  imports: [IvDialogHeader, IvDialogTitle, IvDialogBody, IvHotkeyKeys],
  host: { 'data-slot': 'hotkeys-dialog', class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template>
      <iv-dialog-header>
        <iv-dialog-title>{{ heading() }}</iv-dialog-title>
      </iv-dialog-header>
      <iv-dialog-body [class]="class()">
        @for (group of groups(); track group.name) {
          <section>
            @if (groups().length > 1) {
              <h3 class="cn-hotkeys-heading">{{ group.name }}</h3>
            }
            <dl>
              @for (shortcut of group.shortcuts; track $index) {
                <div class="cn-hotkeys-row flex items-center justify-between gap-4">
                  <dt class="min-w-0">{{ shortcut.description }}</dt>
                  <dd class="shrink-0"><iv-hotkey-keys [combo]="shortcut.combo" /></dd>
                </div>
              }
            </dl>
          </section>
        }
      </iv-dialog-body>
    </ng-template>
  `,
})
export class IvHotkeysDialog {
  readonly combo = input('?')
  readonly heading = input('Keyboard shortcuts')
  /** The group name for shortcuts without a scope. */
  readonly globalLabel = input('General')
  readonly class = input('')

  private readonly hotkeys = inject(IvHotkeys)
  private readonly dialog = inject(IvDialog)
  private readonly content = viewChild.required(TemplateRef)
  private ref?: IvDialogRef

  protected readonly groups = computed(() => {
    const groups = new Map<string, IvShortcut[]>([[this.globalLabel(), []]])
    for (const shortcut of this.hotkeys.shortcuts()) {
      if (!shortcut.description) continue
      const name = shortcut.scope ?? this.globalLabel()
      groups.set(name, [...(groups.get(name) ?? []), shortcut])
    }
    return [...groups].filter(([, list]) => list.length).map(([name, shortcuts]) => ({ name, shortcuts }))
  })

  constructor() {
    effect((onCleanup) =>
      onCleanup(this.hotkeys.add(this.combo(), () => this.show(), { description: this.heading() })),
    )
    inject(DestroyRef).onDestroy(() => this.ref?.close())
  }

  show(): void {
    if (this.ref && !this.ref.closed()) return
    this.ref = this.dialog.open(this.content())
  }
}

export const IV_HOTKEYS_IMPORTS = [IvHotkey, IvHotkeyKeys, IvHotkeysDialog] as const
