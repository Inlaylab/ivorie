import { IvDatePicker } from '@inlaylab/ivorie/date-picker'
import { IvInputOtp } from '@inlaylab/ivorie/input-otp'
import { IvPasswordInput } from '@inlaylab/ivorie/password-input'
import { IvTagsInput } from '@inlaylab/ivorie/tags-input'
import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_NUMBER_FIELD_IMPORTS, IvNumberField } from '@inlaylab/ivorie/number-field'

@Component({
  imports: [IV_NUMBER_FIELD_IMPORTS, ReactiveFormsModule],
  template: `
    <iv-number-field
      aria-label="Quantity"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [locale]="locale()"
      [formatOptions]="formatOptions()"
      [wheel]="wheel()"
      [formControl]="qty"
    />
  `,
})
class Host {
  qty = new FormControl<number | null>(5)
  min = signal<number | null>(0)
  max = signal<number | null>(10)
  step = signal(1)
  locale = signal<string | null>('en-US')
  formatOptions = signal<Intl.NumberFormatOptions>({})
  wheel = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const input = el.querySelector('input') as HTMLInputElement
  const dec = el.querySelector('[data-slot="number-field-decrement"]') as HTMLButtonElement
  const inc = el.querySelector('[data-slot="number-field-increment"]') as HTMLButtonElement
  const key = async (k: string) => {
    input.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    await fixture.whenStable()
  }
  const type = async (v: string) => {
    input.value = v
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const blur = async () => {
    input.dispatchEvent(new FocusEvent('blur'))
    await fixture.whenStable()
  }
  return { fixture, host: fixture.componentInstance, el, input, dec, inc, key, type, blur }
}

describe('IvNumberField', () => {
  it('is a spinbutton with value, bounds and steppers out of the tab order', async () => {
    const { input, dec, inc } = await setup()
    expect(input.getAttribute('role')).toBe('spinbutton')
    expect(input.getAttribute('aria-valuenow')).toBe('5')
    expect(input.getAttribute('aria-valuemin')).toBe('0')
    expect(input.getAttribute('aria-valuemax')).toBe('10')
    expect(input.getAttribute('aria-label')).toBe('Quantity')
    expect(input.value).toBe('5')
    expect(dec.getAttribute('aria-label')).toBe('Decrease')
    expect(inc.getAttribute('aria-label')).toBe('Increase')
    expect(dec.tabIndex).toBe(-1)
    expect(inc.tabIndex).toBe(-1)
  })

  it('steppers change the value by step and disable at the bounds', async () => {
    const { fixture, host, inc, dec } = await setup()
    inc.click()
    await fixture.whenStable()
    expect(host.qty.value).toBe(6)
    host.qty.setValue(10)
    await fixture.whenStable()
    expect(inc.disabled).toBe(true)
    dec.click()
    await fixture.whenStable()
    expect(host.qty.value).toBe(9)
  })

  it('ArrowUp/Down step, PageUp/Down step by ten, Home/End jump to min/max', async () => {
    const { host, key } = await setup()
    await key('ArrowUp')
    expect(host.qty.value).toBe(6)
    await key('ArrowDown')
    await key('ArrowDown')
    expect(host.qty.value).toBe(4)
    await key('PageUp')
    expect(host.qty.value).toBe(10)
    await key('PageDown')
    expect(host.qty.value).toBe(0)
    await key('End')
    expect(host.qty.value).toBe(10)
    await key('Home')
    expect(host.qty.value).toBe(0)
  })

  it('snaps to the step grid and avoids float drift', async () => {
    const { fixture, host, key } = await setup()
    host.step.set(0.1)
    host.qty.setValue(0.2)
    await fixture.whenStable()
    await key('ArrowUp')
    expect(host.qty.value).toBe(0.3)
    host.step.set(1)
    host.qty.setValue(1.5)
    await fixture.whenStable()
    await key('ArrowUp')
    expect(host.qty.value).toBe(2)
  })

  it('typing commits on blur, clamped; empty is null; junk reverts', async () => {
    const { host, input, type, blur } = await setup()
    await type('7')
    expect(host.qty.value).toBe(5)
    await blur()
    expect(host.qty.value).toBe(7)
    await type('42')
    await blur()
    expect(host.qty.value).toBe(10)
    expect(input.value).toBe('10')
    await type('abc')
    await blur()
    expect(host.qty.value).toBe(10)
    expect(input.value).toBe('10')
    await type('')
    await blur()
    expect(host.qty.value).toBe(null)
    expect(input.hasAttribute('aria-valuenow')).toBe(false)
  })

  it('Enter commits the typed text', async () => {
    const { host, type, key } = await setup()
    await type('3')
    await key('Enter')
    expect(host.qty.value).toBe(3)
  })

  it('formats and parses with Intl.NumberFormat: currency, percent, locale', async () => {
    const { fixture, host, input, type, blur } = await setup()
    host.max.set(null)
    host.formatOptions.set({ style: 'currency', currency: 'USD' })
    host.qty.setValue(1234.5)
    await fixture.whenStable()
    expect(input.value).toBe('$1,234.50')
    expect(input.getAttribute('aria-valuetext')).toBe('$1,234.50')
    await type('$2,000.25')
    await blur()
    expect(host.qty.value).toBe(2000.25)

    host.locale.set('de-DE')
    host.formatOptions.set({})
    await fixture.whenStable()
    await type('1.234,5')
    await blur()
    expect(host.qty.value).toBe(1234.5)
    expect(input.value).toBe('1.234,5')

    host.locale.set('en-US')
    host.formatOptions.set({ style: 'percent' })
    host.step.set(0.01)
    host.qty.setValue(0.5)
    await fixture.whenStable()
    expect(input.value).toBe('50%')
    await type('25%')
    await blur()
    expect(host.qty.value).toBe(0.25)
  })

  it('accepts a minus sign', async () => {
    const { host, type, blur } = await setup()
    host.min.set(null)
    await type('-3')
    await blur()
    expect(host.qty.value).toBe(-3)
  })

  it('wheel is off by default; on, it steps while focused', async () => {
    const { fixture, host, input } = await setup()
    const wheel = async (deltaY: number) => {
      input.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }))
      await fixture.whenStable()
    }
    input.focus()
    await wheel(-100)
    expect(host.qty.value).toBe(5)
    host.wheel.set(true)
    await fixture.whenStable()
    await wheel(-100)
    expect(host.qty.value).toBe(6)
    input.blur()
    await wheel(-100)
    expect(host.qty.value).toBe(6)
  })

  it('writes from the form and disables', async () => {
    const { fixture, host, input, inc } = await setup()
    host.qty.setValue(8)
    host.qty.disable()
    await fixture.whenStable()
    expect(input.value).toBe('8')
    expect(input.disabled).toBe(true)
    expect(inc.disabled).toBe(true)
  })

  it('has no axe violations', async () => {
    const { fixture } = await setup()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_NUMBER_FIELD_IMPORTS, FormsModule],
  template: `<iv-number-field aria-label="Count" [(ngModel)]="count" />`,
})
class NgModelHost {
  count: number | null = 2
}

@Component({
  imports: [IV_NUMBER_FIELD_IMPORTS, FormField],
  template: `<iv-number-field aria-label="Count" [formField]="f.count" />`,
})
class SignalFormsHost {
  model = signal({ count: 1 as number | null })
  f = form(this.model)
}

describe('IvNumberField forms', () => {
  it('works with ngModel', async () => {
    const fixture = TestBed.createComponent(NgModelHost)
    await fixture.whenStable()
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('2')
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.count).toBe(3)
  })

  it('works with signal forms', async () => {
    const fixture = TestBed.createComponent(SignalFormsHost)
    await fixture.whenStable()
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('1')
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.model().count).toBe(2)
    fixture.componentInstance.model.set({ count: 9 })
    await fixture.whenStable()
    expect(input.value).toBe('9')
  })
})

@Component({
  imports: [IvNumberField, IvDatePicker, IvInputOtp, IvPasswordInput, IvTagsInput],
  template: `
    <iv-number-field id="number" aria-label="Number" />
    <iv-date-picker id="date" />
    <iv-input-otp id="code" [maxLength]="4" aria-label="Code" />
    <iv-password-input id="password" />
    <iv-tags-input id="tags" />
  `,
})
class StaticIdHost {}

describe('a static id on a field part', () => {
  it('moves to the inner control, so <label for> finds it', async () => {
    const fixture = TestBed.createComponent(StaticIdHost)
    await fixture.whenStable()
    for (const id of ['number', 'date', 'code', 'password', 'tags']) {
      const found = [...fixture.nativeElement.querySelectorAll(`[id="${id}"]`)] as Element[]
      expect(found.map((e) => e.tagName.startsWith('IV-')), id).toEqual([false])
    }
  })
})
