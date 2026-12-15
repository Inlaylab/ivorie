import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { LiveAnnouncer } from '@angular/cdk/a11y'
import { describe, expect, it, vi } from 'vitest'
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input'

@Component({
  imports: [IV_TAGS_INPUT_IMPORTS, ReactiveFormsModule],
  template: `
    <iv-tags-input
      aria-label="Labels"
      placeholder="Add label"
      class="max-w-sm"
      [max]="max()"
      [validate]="validate"
      [formControl]="tags"
    />
  `,
})
class Host {
  tags = new FormControl<string[]>(['bug', 'docs'], { nonNullable: true })
  max = signal<number | undefined>(undefined)
  validate = (tag: string) => tag.length <= 10
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue()
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const input = el.querySelector('input') as HTMLInputElement
  const chips = () => [...el.querySelectorAll<HTMLElement>('[data-slot="tags-input-item"]')]
  const texts = () => chips().map((c) => c.textContent!.trim())
  const key = async (target: HTMLElement, k: string) => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })
    target.dispatchEvent(e)
    await fixture.whenStable()
    return e
  }
  const type = async (v: string) => {
    input.value = v
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  return { fixture, host: fixture.componentInstance, el, input, chips, texts, key, type, announce }
}

describe('IvTagsInput', () => {
  it('renders each tag as a chip with a named remove button', async () => {
    const { el, input, texts } = await setup()
    expect(texts()).toEqual(['bug', 'docs'])
    const remove = el.querySelector('[data-slot="tags-input-remove"]')!
    expect(remove.getAttribute('aria-label')).toBe('Remove bug')
    expect(input.getAttribute('aria-label')).toBe('Labels')
    expect(input.placeholder).toBe('Add label')
    const host = el.querySelector('[data-slot="tags-input"]')!
    expect(host.classList).toContain('cn-tags-input')
    expect(host.classList).toContain('max-w-sm')
  })

  it('Enter and a typed comma add the tag; Enter on empty text does not block submit', async () => {
    const { host, input, texts, key, type, announce } = await setup()
    await type(' ui ')
    expect((await key(input, 'Enter')).defaultPrevented).toBe(true)
    expect(texts()).toEqual(['bug', 'docs', 'ui'])
    expect(input.value).toBe('')
    expect(host.tags.value).toEqual(['bug', 'docs', 'ui'])
    expect(announce).toHaveBeenLastCalledWith('Added ui', 'polite')
    await type('api,')
    expect(texts()).toEqual(['bug', 'docs', 'ui', 'api'])
    expect(input.value).toBe('')
    expect((await key(input, 'Enter')).defaultPrevented).toBe(false)
  })

  it('paste splits on commas and new lines', async () => {
    const { input, texts, fixture } = await setup()
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => 'a, b\nc,,b' } })
    input.dispatchEvent(paste)
    expect(paste.defaultPrevented).toBe(true)
    await fixture.whenStable()
    expect(texts()).toEqual(['bug', 'docs', 'a', 'b', 'c'])
  })

  it('paste replaces the selected text, at the caret', async () => {
    const { input, texts, fixture } = await setup()
    input.value = 'draft'
    input.setSelectionRange(0, 5)
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => 'red, blue' } })
    input.dispatchEvent(paste)
    await fixture.whenStable()
    expect(texts()).toEqual(['bug', 'docs', 'red', 'blue'])
  })

  it('rejects duplicates, tags that fail validate, and tags past max; the text stays', async () => {
    const { host, input, texts, key, type, fixture } = await setup()
    await type('bug')
    await key(input, 'Enter')
    expect(texts()).toEqual(['bug', 'docs'])
    expect(input.value).toBe('bug')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    await type('much-too-long-tag')
    await key(input, 'Enter')
    expect(texts()).toEqual(['bug', 'docs'])
    host.max.set(2)
    await fixture.whenStable()
    await type('ui')
    await key(input, 'Enter')
    expect(texts()).toEqual(['bug', 'docs'])
    await type('')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
  })

  it('Backspace on empty input moves the last tag back into the input', async () => {
    const { host, input, texts, key, announce } = await setup()
    await key(input, 'Backspace')
    expect(texts()).toEqual(['bug'])
    expect(input.value).toBe('docs')
    expect(host.tags.value).toEqual(['bug'])
    expect(announce).toHaveBeenLastCalledWith('Editing docs', 'polite')
  })

  it('arrows move focus across chips; Delete and Backspace remove the focused chip', async () => {
    const { el, input, chips, texts, key, announce } = await setup()
    input.focus()
    await key(input, 'ArrowLeft')
    expect(document.activeElement).toBe(chips()[1])
    await key(chips()[1], 'ArrowLeft')
    expect(document.activeElement).toBe(chips()[0])
    await key(chips()[0], 'ArrowRight')
    expect(document.activeElement).toBe(chips()[1])
    await key(chips()[1], 'ArrowRight')
    expect(document.activeElement).toBe(input)
    await key(input, 'ArrowLeft')
    await key(chips()[1], 'Backspace')
    expect(texts()).toEqual(['bug'])
    expect(announce).toHaveBeenLastCalledWith('Removed docs', 'polite')
    expect(document.activeElement).toBe(chips()[0])
    await key(chips()[0], 'Delete')
    expect(texts()).toEqual([])
    expect(document.activeElement).toBe(input)
    expect(el.querySelectorAll('[tabindex="0"]').length).toBe(0)
  })

  it('the remove button removes its tag', async () => {
    const { el, texts, fixture } = await setup()
    el.querySelector<HTMLButtonElement>('[aria-label="Remove bug"]')!.click()
    await fixture.whenStable()
    expect(texts()).toEqual(['docs'])
  })

  it('writes from the form and disables', async () => {
    const { host, input, texts, fixture, el } = await setup()
    host.tags.setValue(['x'])
    host.tags.disable()
    await fixture.whenStable()
    expect(texts()).toEqual(['x'])
    expect(input.disabled).toBe(true)
    expect(el.querySelector<HTMLButtonElement>('[data-slot="tags-input-remove"]')!.disabled).toBe(true)
  })

  it('has no axe violations', async () => {
    const { fixture } = await setup()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_TAGS_INPUT_IMPORTS, FormsModule],
  template: `<iv-tags-input aria-label="Tags" [(ngModel)]="tags" />`,
})
class NgModelHost {
  tags = signal(['a'])
}

describe('IvTagsInput with ngModel', () => {
  it('binds both ways', async () => {
    const fixture = TestBed.createComponent(NgModelHost)
    await fixture.whenStable()
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    input.value = 'b'
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.tags()).toEqual(['a', 'b'])
    fixture.componentInstance.tags.set(['z'])
    await fixture.whenStable()
    expect(fixture.nativeElement.querySelector('[data-slot="tags-input-item"]').textContent.trim()).toBe('z')
  })
})

@Component({
  imports: [IV_TAGS_INPUT_IMPORTS, FormField],
  template: `<iv-tags-input aria-label="Tags" [formField]="f.tags" />`,
})
class SignalFormHost {
  model = signal({ tags: ['a'] })
  off = signal(false)
  f = form(this.model, (p) => disabled(p.tags, { when: () => this.off() }))
}

describe('IvTagsInput with signal forms', () => {
  it('model to view, view to model, disabled', async () => {
    const fixture = TestBed.createComponent(SignalFormHost)
    await fixture.whenStable()
    const host = fixture.componentInstance
    const el = fixture.nativeElement as HTMLElement
    const input = el.querySelector('input') as HTMLInputElement
    host.model.set({ tags: ['x', 'y'] })
    await fixture.whenStable()
    expect(el.querySelectorAll('[data-slot="tags-input-item"]').length).toBe(2)
    input.value = 'z'
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await fixture.whenStable()
    expect(host.model().tags).toEqual(['x', 'y', 'z'])
    host.off.set(true)
    await fixture.whenStable()
    expect(input.disabled).toBe(true)
  })
})
