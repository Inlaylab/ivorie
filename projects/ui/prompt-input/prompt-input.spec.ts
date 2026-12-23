import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage, PromptInputStatus } from '@inlaylab/ivorie/prompt-input'

@Component({
  imports: [IV_PROMPT_INPUT_IMPORTS],
  template: `
    <form
      ivPromptInput
      [(value)]="value"
      [(files)]="files"
      [status]="status()"
      [accept]="accept()"
      (send)="sent.push($event)"
      (stop)="stops = stops + 1"
      (rejected)="rejected.push($event)"
    >
      <iv-prompt-input-attachments />
      <textarea ivPromptInputTextarea placeholder="Ask anything"></textarea>
      <iv-prompt-input-toolbar>
        <iv-prompt-input-tools><button ivPromptInputAttach></button></iv-prompt-input-tools>
        <button ivPromptInputSubmit></button>
      </iv-prompt-input-toolbar>
    </form>
  `,
})
class Host {
  value = signal('')
  files = signal<File[]>([])
  status = signal<PromptInputStatus>('ready')
  accept = signal<string | undefined>(undefined)
  sent: PromptInputMessage[] = []
  rejected: File[][] = []
  stops = 0
}

async function render(setup?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host)
  setup?.(fixture.componentInstance)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const q = <T extends Element>(s: string) => el.querySelector(s) as T
  return {
    fixture,
    el,
    host: fixture.componentInstance,
    form: q<HTMLFormElement>('form'),
    textarea: q<HTMLTextAreaElement>('textarea'),
    submit: q<HTMLButtonElement>('[data-slot="prompt-input-submit"]'),
    attach: q<HTMLButtonElement>('[data-slot="prompt-input-attach"]'),
    stable: () => fixture.whenStable(),
  }
}

const type = (textarea: HTMLTextAreaElement, text: string) => {
  textarea.value = text
  textarea.dispatchEvent(new Event('input'))
}
const enter = (textarea: HTMLTextAreaElement, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init })
  textarea.dispatchEvent(event)
  return event
}
/** jsdom has no DataTransfer: give the event the part of it the component reads. */
const withFiles = (event: Event, key: 'dataTransfer' | 'clipboardData', files: File[]) => {
  Object.defineProperty(event, key, { value: { files, types: ['Files'] } })
  return event
}
const png = () => new File(['x'], 'shot.png', { type: 'image/png' })
const pdf = () => new File(['x'], 'brief.pdf', { type: 'application/pdf' })

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => vi.restoreAllMocks())

describe('IvPromptInput', () => {
  it('labels the field and the buttons; Send waits for text', async () => {
    const { el, textarea, submit, attach } = await render()
    expect(textarea.getAttribute('aria-label')).toBe('Message')
    expect([submit.type, submit.getAttribute('aria-label'), submit.disabled]).toEqual(['submit', 'Send', true])
    expect([attach.type, attach.getAttribute('aria-label')]).toEqual(['button', 'Add files'])
    expect(el.querySelector('[data-slot="attachment"]')).toBeNull()
    await expect(el).toHaveNoViolations()
  })

  it('Enter sends and clears; Shift+Enter and composing Enter do not', async () => {
    const { host, textarea, submit, stable } = await render()
    type(textarea, 'Hello')
    await stable()
    expect(host.value()).toBe('Hello')
    expect(submit.disabled).toBe(false)
    expect(enter(textarea, { shiftKey: true }).defaultPrevented).toBe(false)
    expect(enter(textarea, { isComposing: true }).defaultPrevented).toBe(false)
    expect(host.sent).toEqual([])
    expect(enter(textarea).defaultPrevented).toBe(true)
    await stable()
    expect(host.sent).toEqual([{ text: 'Hello', files: [] }])
    expect([host.value(), textarea.value]).toEqual(['', ''])
  })

  it('while a reply streams, the button stops it and Enter does not send', async () => {
    const { host, textarea, submit, form, stable } = await render((h) => h.status.set('streaming'))
    expect([submit.getAttribute('aria-label'), submit.disabled]).toEqual(['Stop', false])
    expect(form.getAttribute('aria-busy')).toBe('true')
    type(textarea, 'More')
    enter(textarea)
    submit.click()
    await stable()
    expect(host.sent).toEqual([])
    expect(host.stops).toBe(1)
  })

  it('pasted files become attachments that can be removed, and are sent with the text', async () => {
    const { el, host, textarea, stable } = await render()
    const paste = withFiles(new Event('paste', { bubbles: true, cancelable: true }), 'clipboardData', [png(), pdf()])
    textarea.dispatchEvent(paste)
    await stable()
    expect(paste.defaultPrevented).toBe(true)
    expect(host.files().map((f) => f.name)).toEqual(['shot.png', 'brief.pdf'])
    const titles = [...el.querySelectorAll('[data-slot="attachment-title"]')].map((t) => t.textContent!.trim())
    expect(titles).toEqual(['shot.png', 'brief.pdf'])
    expect(el.querySelector('img')!.getAttribute('src')).toBe('blob:preview')
    ;(el.querySelector('[aria-label="Remove brief.pdf"]') as HTMLButtonElement).click()
    await stable()
    expect(host.files().map((f) => f.name)).toEqual(['shot.png'])
    enter(textarea)
    await stable()
    expect(host.sent[0].files.map((f) => f.name)).toEqual(['shot.png'])
    expect(host.files()).toEqual([])
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview')
  })

  it('takes dropped files that match accept and reports the rest', async () => {
    const { host, form, stable } = await render((h) => h.accept.set('image/*'))
    form.dispatchEvent(withFiles(new Event('dragover', { bubbles: true, cancelable: true }), 'dataTransfer', []))
    await stable()
    expect(form.hasAttribute('data-dragging')).toBe(true)
    const drop = withFiles(new Event('drop', { bubbles: true, cancelable: true }), 'dataTransfer', [png(), pdf()])
    form.dispatchEvent(drop)
    await stable()
    expect(drop.defaultPrevented).toBe(true)
    expect(form.hasAttribute('data-dragging')).toBe(false)
    expect(host.files().map((f) => f.name)).toEqual(['shot.png'])
    expect(host.rejected.map((r) => r.map((f) => f.name))).toEqual([['brief.pdf']])
  })
})
