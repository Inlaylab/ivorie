import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_EDITABLE_IMPORTS, IvEditableActivation } from '@inlaylab/ivorie/editable'

@Component({
  imports: [IV_EDITABLE_IMPORTS, ReactiveFormsModule],
  template: `
    <iv-editable
      aria-label="Title"
      placeholder="Untitled"
      [activateOn]="activateOn()"
      [formControl]="title"
      (save)="saved.set($event)"
      (cancel)="cancelled.set(cancelled() + 1)"
    />
    <button type="button">Elsewhere</button>
  `,
})
class Host {
  title = new FormControl('Draft')
  activateOn = signal<IvEditableActivation>('click')
  saved = signal<string | null>(null)
  cancelled = signal(0)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const preview = () => el.querySelector('[data-slot="editable-preview"]') as HTMLButtonElement | null
  const field = () => el.querySelector('[data-slot="editable-input"]') as HTMLInputElement | null
  const open = async () => {
    preview()!.click()
    await fixture.whenStable()
  }
  const type = async (v: string) => {
    field()!.value = v
    field()!.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const key = async (k: string) => {
    field()!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    await fixture.whenStable()
  }
  return { fixture, host: fixture.componentInstance, el, preview, field, open, type, key }
}

describe('IvEditable', () => {
  it('preview shows the value and names the field', async () => {
    const { preview, field } = await setup()
    expect(preview()!.textContent!.trim()).toBe('Draft')
    expect(preview()!.getAttribute('aria-label')).toBe('Title: Draft')
    expect(field()).toBeNull()
  })

  it('click opens a focused input with the value; Enter saves and returns focus', async () => {
    const { host, preview, field, open, type, key } = await setup()
    await open()
    expect(field()!.value).toBe('Draft')
    expect(document.activeElement).toBe(field())
    expect(field()!.getAttribute('aria-label')).toBe('Title')
    await type('Final')
    await key('Enter')
    expect(field()).toBeNull()
    expect(host.title.value).toBe('Final')
    expect(host.saved()).toBe('Final')
    expect(document.activeElement).toBe(preview())
  })

  it('Escape cancels and keeps the old value', async () => {
    const { host, field, open, type, key } = await setup()
    await open()
    await type('Nope')
    await key('Escape')
    expect(field()).toBeNull()
    expect(host.title.value).toBe('Draft')
    expect(host.cancelled()).toBe(1)
    expect(host.saved()).toBeNull()
  })

  it('blur saves', async () => {
    const { host, field, open, type, fixture } = await setup()
    await open()
    await type('Blurred')
    field()!.blur()
    await fixture.whenStable()
    expect(field()).toBeNull()
    expect(host.title.value).toBe('Blurred')
    expect(host.title.touched).toBe(true)
  })

  it('activateOn focus opens on focus; returning focus after Escape does not reopen', async () => {
    const { fixture, host, preview, field, key } = await setup()
    host.activateOn.set('focus')
    await fixture.whenStable()
    preview()!.focus()
    await fixture.whenStable()
    expect(field()).not.toBeNull()
    await key('Escape')
    expect(field()).toBeNull()
    expect(document.activeElement).toBe(preview())
  })

  it('empty value shows the placeholder', async () => {
    const { fixture, host, preview } = await setup()
    host.title.setValue('')
    await fixture.whenStable()
    expect(preview()!.textContent!.trim()).toBe('Untitled')
    expect(preview()!.hasAttribute('data-placeholder')).toBe(true)
  })

  it('writes from the form and disables', async () => {
    const { fixture, host, preview, open, field } = await setup()
    host.title.setValue('From form')
    host.title.disable()
    await fixture.whenStable()
    expect(preview()!.textContent!.trim()).toBe('From form')
    expect(preview()!.disabled).toBe(true)
    await open()
    expect(field()).toBeNull()
  })

  it('has no axe violations, in preview and in edit', async () => {
    const { fixture, open } = await setup()
    await expect(fixture.nativeElement).toHaveNoViolations()
    await open()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_EDITABLE_IMPORTS, FormsModule],
  template: `<iv-editable aria-label="Name" [(ngModel)]="name" />`,
})
class NgModelHost {
  name = 'Ada'
}

@Component({
  imports: [IV_EDITABLE_IMPORTS, FormField],
  template: `<iv-editable aria-label="Name" [formField]="f.name" />`,
})
class SignalFormsHost {
  model = signal({ name: 'Ada' })
  f = form(this.model)
}

async function editTo(fixture: { nativeElement: HTMLElement; whenStable(): Promise<unknown> }, text: string) {
  ;(fixture.nativeElement.querySelector('[data-slot="editable-preview"]') as HTMLElement).click()
  await fixture.whenStable()
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
  input.value = text
  input.dispatchEvent(new Event('input'))
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }))
  await fixture.whenStable()
}

describe('IvEditable forms', () => {
  it('works with ngModel', async () => {
    const fixture = TestBed.createComponent(NgModelHost)
    await fixture.whenStable()
    expect(fixture.nativeElement.textContent).toContain('Ada')
    await editTo(fixture, 'Grace')
    expect(fixture.componentInstance.name).toBe('Grace')
  })

  it('works with signal forms', async () => {
    const fixture = TestBed.createComponent(SignalFormsHost)
    await fixture.whenStable()
    expect(fixture.nativeElement.textContent).toContain('Ada')
    await editTo(fixture, 'Grace')
    expect(fixture.componentInstance.model().name).toBe('Grace')
    fixture.componentInstance.model.set({ name: 'Linus' })
    await fixture.whenStable()
    expect(fixture.nativeElement.textContent).toContain('Linus')
  })
})
