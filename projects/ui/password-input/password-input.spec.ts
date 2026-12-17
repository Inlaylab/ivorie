import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_PASSWORD_INPUT_IMPORTS, IvPasswordRule } from '@inlaylab/ivorie/password-input'

const RULES: IvPasswordRule[] = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One number', test: (v) => /\d/.test(v) },
  { label: 'One capital letter', test: (v) => /[A-Z]/.test(v) },
]

@Component({
  imports: [IV_PASSWORD_INPUT_IMPORTS, ReactiveFormsModule],
  template: `
    <iv-password-input
      id="pw"
      aria-label="Password"
      autocomplete="new-password"
      class="max-w-sm"
      [rules]="rules()"
      [formControl]="password"
    />
  `,
})
class Host {
  password = new FormControl('', { nonNullable: true })
  rules = signal(RULES)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const input = el.querySelector('input') as HTMLInputElement
  const toggle = el.querySelector('[data-slot="password-input-toggle"] button') as HTMLButtonElement
  const rules = () => [...el.querySelectorAll<HTMLElement>('[data-slot="password-input-rule"]')]
  const meter = () => el.querySelector('[role="meter"]') as HTMLElement | null
  const type = async (v: string) => {
    input.value = v
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  return { fixture, host: fixture.componentInstance, el, input, toggle, rules, meter, type }
}

describe('IvPasswordInput', () => {
  it('a password input with its label, id and autocomplete', async () => {
    const { el, input } = await setup()
    expect(input.type).toBe('password')
    expect(input.id).toBe('pw')
    expect(input.getAttribute('aria-label')).toBe('Password')
    expect(input.getAttribute('autocomplete')).toBe('new-password')
    const host = el.querySelector('[data-slot="password-input"]')!
    expect(host.classList).toContain('cn-password-input')
    expect(host.classList).toContain('max-w-sm')
  })

  it('the toggle shows and hides the password and keeps its pressed state', async () => {
    const { fixture, input, toggle } = await setup()
    expect(toggle.getAttribute('aria-label')).toBe('Show password')
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    toggle.click()
    await fixture.whenStable()
    expect(input.type).toBe('text')
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    toggle.click()
    await fixture.whenStable()
    expect(input.type).toBe('password')
  })

  it('rules show met and unmet; the meter counts met rules', async () => {
    const { input, rules, meter, type, el } = await setup()
    const text = () => rules().map((r) => r.textContent!.replace(/\s+/g, ' ').trim())
    expect(text()).toEqual(['At least 8 characters (not met)', 'One number (not met)', 'One capital letter (not met)'])
    expect(meter()!.getAttribute('aria-valuenow')).toBe('0')
    expect(meter()!.getAttribute('aria-valuemax')).toBe('3')
    await type('abc12345')
    expect(rules().map((r) => r.hasAttribute('data-met'))).toEqual([true, true, false])
    expect(text()).toEqual(['At least 8 characters (met)', 'One number (met)', 'One capital letter (not met)'])
    expect(meter()!.getAttribute('aria-valuenow')).toBe('2')
    const list = el.querySelector('[data-slot="password-input-rules"]')!
    expect(input.getAttribute('aria-describedby')).toBe(list.id)
  })

  it('no rules: no list and no meter', async () => {
    const { fixture, host, rules, meter, input } = await setup()
    host.rules.set([])
    await fixture.whenStable()
    expect(rules().length).toBe(0)
    expect(meter()).toBeNull()
    expect(input.hasAttribute('aria-describedby')).toBe(false)
  })

  it('reactive forms: view to model, model to view, disabled', async () => {
    const { fixture, host, input, toggle, type } = await setup()
    await type('hunter2')
    expect(host.password.value).toBe('hunter2')
    host.password.setValue('S3cretPass')
    host.password.disable()
    await fixture.whenStable()
    expect(input.value).toBe('S3cretPass')
    expect(input.disabled).toBe(true)
    expect(toggle.disabled).toBe(true)
  })

  it('has no axe violations', async () => {
    const { fixture, type } = await setup()
    await type('abc1')
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_PASSWORD_INPUT_IMPORTS, FormsModule],
  template: `<iv-password-input aria-label="Password" [(ngModel)]="pw" />`,
})
class NgModelHost {
  pw = signal('one')
}

describe('IvPasswordInput with ngModel', () => {
  it('binds both ways', async () => {
    const fixture = TestBed.createComponent(NgModelHost)
    await fixture.whenStable()
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('one')
    input.value = 'two'
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    expect(fixture.componentInstance.pw()).toBe('two')
  })
})

@Component({
  imports: [IV_PASSWORD_INPUT_IMPORTS, FormField],
  template: `<iv-password-input aria-label="Password" [formField]="f.pw" />`,
})
class SignalFormHost {
  model = signal({ pw: '' })
  off = signal(false)
  f = form(this.model, (p) => disabled(p.pw, { when: () => this.off() }))
}

describe('IvPasswordInput with signal forms', () => {
  it('model to view, view to model, disabled, touched', async () => {
    const fixture = TestBed.createComponent(SignalFormHost)
    await fixture.whenStable()
    const host = fixture.componentInstance
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    host.model.set({ pw: 'abc' })
    await fixture.whenStable()
    expect(input.value).toBe('abc')
    input.value = 'xyz'
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new FocusEvent('blur'))
    await fixture.whenStable()
    expect(host.model().pw).toBe('xyz')
    expect(host.f.pw().touched()).toBe(true)
    host.off.set(true)
    await fixture.whenStable()
    expect(input.disabled).toBe(true)
  })
})
