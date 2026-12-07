import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { FormField, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_MENTION_IMPORTS, IvMentionEvent, IvMentionItem, IvMentionSources } from '@inlaylab/ivorie/mention'
import { IV_PROMPT_INPUT_IMPORTS, PromptInputMessage } from '@inlaylab/ivorie/prompt-input'

const PEOPLE: IvMentionItem[] = [
  { value: 'ada', label: 'Ada', description: 'Design' },
  { value: 'alan', label: 'Alan', description: 'Platform' },
  { value: 'linus', label: 'Linus' },
]
const COMMANDS: IvMentionItem[] = [
  { value: 'summarize', label: 'summarize' },
  { value: 'translate', label: 'translate' },
]

@Component({
  imports: [IV_MENTION_IMPORTS, ReactiveFormsModule],
  template: `
    <label for="note">Note</label>
    <textarea id="note" [ivMention]="sources" [formControl]="text" (mentioned)="events.push($event)"></textarea>
  `,
})
class Host {
  sources: IvMentionSources = {
    '@': PEOPLE,
    '/': (query: string) => Promise.resolve(COMMANDS.filter((c) => c.label.startsWith(query))),
  }
  text = new FormControl('')
  events: IvMentionEvent[] = []
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const field = (fixture.nativeElement as HTMLElement).querySelector<HTMLTextAreaElement | HTMLInputElement>('textarea, input')!
  const type_ = async (value: string) => {
    field.value = value
    field.setSelectionRange(value.length, value.length)
    field.dispatchEvent(new Event('input', { bubbles: true }))
    await fixture.whenStable()
    await new Promise((r) => setTimeout(r))
    await fixture.whenStable()
  }
  const key = async (k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })
    field.dispatchEvent(event)
    await fixture.whenStable()
    return event
  }
  const options = () => [...document.querySelectorAll<HTMLElement>('[data-slot="mention-item"]')]
  const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')
  return { fixture, host: fixture.componentInstance, field, type: type_, key, options, listbox }
}

describe('IvMention', () => {
  it('creates no overlay until the reader types a trigger', async () => {
    const { field, listbox } = await render(Host)
    expect(listbox()).toBeNull()
    expect(document.querySelector('.cdk-overlay-container')?.childElementCount ?? 0).toBe(0)
    // aria-expanded is not allowed on a textarea (role textbox); an input gets it, see below.
    expect(field.getAttribute('aria-expanded')).toBeNull()
    expect(field.getAttribute('aria-autocomplete')).toBe('list')
  })

  it('opens a listbox filtered by the query after @ and wires the combobox attributes', async () => {
    const { field, type, options, listbox } = await render(Host)
    await type('Ask @a')
    expect(options().map((o) => o.textContent!.trim())).toEqual(['Ada Design', 'Alan Platform'])
    expect(field.getAttribute('aria-expanded')).toBeNull()
    expect(field.getAttribute('aria-controls')).toBe(listbox()!.id)
    expect(field.getAttribute('aria-activedescendant')).toBe(options()[0].id)
    expect(options()[0].getAttribute('aria-selected')).toBe('true')
    await expect(field.parentElement!).toHaveNoViolations()
    await expect(listbox()!.parentElement!).toHaveNoViolations()
  })

  it('opens only at the start of a word', async () => {
    const { type, listbox } = await render(Host)
    await type('mail me@a')
    expect(listbox()).toBeNull()
  })

  it('moves with the arrows and inserts the label on Enter, updating the form and emitting mentioned', async () => {
    const { field, host, type, key, options, listbox } = await render(Host)
    await type('Hi @a')
    await key('ArrowDown')
    expect(field.getAttribute('aria-activedescendant')).toBe(options()[1].id)
    await key('ArrowDown')
    expect(field.getAttribute('aria-activedescendant')).toBe(options()[0].id)
    await key('ArrowUp')
    expect(field.getAttribute('aria-activedescendant')).toBe(options()[1].id)
    const enter = await key('Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(field.value).toBe('Hi @Alan ')
    expect(field.selectionStart).toBe(9)
    expect(host.text.value).toBe('Hi @Alan ')
    expect(host.events).toEqual([{ trigger: '@', item: PEOPLE[1] }])
    expect(listbox()).toBeNull()
    expect(field.getAttribute('aria-expanded')).toBeNull()
    expect(field.getAttribute('aria-activedescendant')).toBeNull()
  })

  it('asks a function source for items, and Tab selects', async () => {
    const { field, type, key, options } = await render(Host)
    await type('/tr')
    expect(options().map((o) => o.textContent!.trim())).toEqual(['translate'])
    await key('Tab')
    expect(field.value).toBe('/translate ')
  })

  it('selects on click and keeps text after the caret', async () => {
    const { fixture, field, type, options } = await render(Host)
    await type('Hi @li')
    field.value = 'Hi @li, thanks'
    field.setSelectionRange(6, 6)
    options()[0].click()
    await fixture.whenStable()
    expect(field.value).toBe('Hi @Linus , thanks')
  })

  it('closes on Escape without changing the text, and on blur', async () => {
    const { fixture, field, type, key, listbox } = await render(Host)
    await type('@')
    expect(listbox()).not.toBeNull()
    const esc = await key('Escape')
    expect(esc.defaultPrevented).toBe(true)
    expect(listbox()).toBeNull()
    expect(field.value).toBe('@')
    // Keys do nothing while closed.
    expect((await key('Enter')).defaultPrevented).toBe(false)

    await type('@a')
    expect(listbox()).not.toBeNull()
    field.dispatchEvent(new FocusEvent('blur'))
    await fixture.whenStable()
    expect(listbox()).toBeNull()
  })
})

@Component({
  imports: [IV_MENTION_IMPORTS, FormField],
  template: `<input aria-label="To" [ivMention]="{ '@': people }" [formField]="f.to" />`,
})
class SignalHost {
  people = PEOPLE
  model = signal({ to: '' })
  f = form(this.model)
}

describe('IvMention on an input with Signal Forms', () => {
  it('is a combobox and writes the mention to the model', async () => {
    const { field, host, type, key } = await render(SignalHost)
    expect(field.getAttribute('role')).toBe('combobox')
    expect(field.getAttribute('aria-expanded')).toBe('false')
    await type('@li')
    expect(field.getAttribute('aria-expanded')).toBe('true')
    await key('Enter')
    expect(host.model().to).toBe('@Linus ')
    await expect(field.parentElement!).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_MENTION_IMPORTS, IV_PROMPT_INPUT_IMPORTS],
  template: `
    <form ivPromptInput [(value)]="value" (send)="sent.push($event)">
      <textarea ivPromptInputTextarea [ivMention]="{ '@': people }"></textarea>
    </form>
  `,
})
class PromptHost {
  people = PEOPLE
  value = signal('')
  sent: PromptInputMessage[] = []
}

describe('IvMention in a prompt input', () => {
  it('Enter picks the mention instead of sending; the next Enter sends', async () => {
    const { host, type, key } = await render(PromptHost)
    await type('Ping @ad')
    await key('Enter')
    expect(host.value()).toBe('Ping @Ada ')
    expect(host.sent).toEqual([])
    await key('Enter')
    expect(host.sent.map((m) => m.text)).toEqual(['Ping @Ada '])
  })
})
