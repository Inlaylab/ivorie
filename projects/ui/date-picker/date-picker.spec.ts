import { Component, LOCALE_ID, PLATFORM_ID, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { afterEach, describe, expect, it } from 'vitest'
import { IvDateRange } from '@inlaylab/ivorie/calendar'
import { IV_DATE_PICKER_IMPORTS, IvDatePreset, IvDatePickerValue } from '@inlaylab/ivorie/date-picker'

const D = (y: number, m: number, d: number) => new Date(y, m - 1, d)

@Component({
  imports: [IV_DATE_PICKER_IMPORTS, FormsModule],
  template: `
    <iv-date-picker
      aria-label="Due date"
      [(ngModel)]="date"
      [presets]="presets"
      [minDate]="min()"
      (valueChange)="changes.push($event)"
      class="w-60"
    />
  `,
})
class SingleHost {
  date = signal<Date | null>(null)
  min = signal<Date | null>(null)
  presets: IvDatePreset[] = [{ label: 'New year', value: () => D(2026, 1, 1) }]
  changes: IvDatePickerValue[] = []
}

@Component({
  imports: [IV_DATE_PICKER_IMPORTS, FormsModule],
  template: `<iv-date-picker mode="range" aria-label="Stay" [(ngModel)]="range" [numberOfMonths]="months()" />`,
})
class RangeHost {
  range = signal<IvDateRange | null>(null)
  months = signal<1 | 2 | undefined>(undefined)
}

@Component({
  imports: [IV_DATE_PICKER_IMPORTS, ReactiveFormsModule],
  template: `<iv-date-picker aria-label="Start" [formControl]="control" />`,
})
class FormHost {
  control = new FormControl<Date | null>(D(2026, 3, 4))
}

@Component({
  imports: [IV_DATE_PICKER_IMPORTS, FormField],
  template: `<iv-date-picker aria-label="Start" [formField]="f.start" />`,
})
class SignalHost {
  model = signal({ start: null as Date | null })
  off = signal(false)
  f = form(this.model, (p) => disabled(p.start, { when: () => this.off() }))
}

async function render<T>(host: new () => T, locale = 'en-US') {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] })
  const fixture = TestBed.createComponent(host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const input = el.querySelector('input') as HTMLInputElement
  const trigger = el.querySelector('[data-slot="popover-trigger"]') as HTMLButtonElement
  const type = async (text: string) => {
    input.value = text
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new Event('change'))
    await fixture.whenStable()
  }
  const open = async () => {
    trigger.click()
    await fixture.whenStable()
    return document.querySelector('[data-slot="popover-content"]') as HTMLElement
  }
  const day = (iso: string) =>
    document.querySelector(`[data-slot="popover-content"] button[data-day="${iso}"]:not([data-outside])`) as HTMLButtonElement
  return { fixture, el, host: fixture.componentInstance, input, trigger, type, open, day }
}

afterEach(() => document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')))

describe('IvDatePicker', () => {
  it('renders an input and a calendar button, merges class', async () => {
    const { el, input, trigger } = await render(SingleHost)
    const host = el.querySelector('[data-slot="date-picker"]')!
    expect(host.className).toContain('w-60')
    expect(input.getAttribute('aria-label')).toBe('Due date')
    expect(input.placeholder).toBe('MM/DD/YYYY')
    expect(trigger.getAttribute('aria-label')).toBe('Choose date')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('ngModel → input text in the locale format', async () => {
    const { fixture, host, input } = await render(SingleHost)
    host.date.set(D(2026, 1, 20))
    await fixture.whenStable()
    expect(input.value).toBe('01/20/2026')
  })

  it('typed text parses by locale order and updates the model', async () => {
    const { host, input, type } = await render(SingleHost)
    await type('2/3/2026')
    expect(host.date()).toEqual(D(2026, 2, 3))
    expect(input.value).toBe('02/03/2026')
    expect(host.changes).toEqual([D(2026, 2, 3)])
  })

  it('de reads day first; ISO always works', async () => {
    const { host, input, type } = await render(SingleHost, 'de-DE')
    expect(input.placeholder).toBe('DD.MM.YYYY')
    await type('3.2.26')
    expect(host.date()).toEqual(D(2026, 2, 3))
    expect(input.value).toBe('03.02.2026')
    await type('2026-05-09')
    expect(host.date()).toEqual(D(2026, 5, 9))
  })

  it('bad or out of range text sets aria-invalid and keeps the value', async () => {
    const { fixture, host, input, type } = await render(SingleHost)
    host.date.set(D(2026, 1, 20))
    host.min.set(D(2026, 1, 10))
    await fixture.whenStable()
    await type('13/40/2026')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(host.date()).toEqual(D(2026, 1, 20))
    await type('01/05/2026')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    await type('01/12/2026')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(host.date()).toEqual(D(2026, 1, 12))
  })

  it('empty text clears the value', async () => {
    const { fixture, host, type } = await render(SingleHost)
    host.date.set(D(2026, 1, 20))
    await fixture.whenStable()
    await type('  ')
    expect(host.date()).toBeNull()
  })

  it('opens on the value month, focuses the picked day, picks and closes', async () => {
    const { fixture, host, open, day, input, trigger } = await render(SingleHost)
    host.date.set(D(2026, 1, 20))
    await fixture.whenStable()
    const panel = await open()
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(day('2026-01-20').getAttribute('tabindex')).toBe('0')
    day('2026-01-25').click()
    await fixture.whenStable()
    expect(host.date()).toEqual(D(2026, 1, 25))
    expect(input.value).toBe('01/25/2026')
    expect(document.querySelector('[data-slot="popover-content"]')).toBeNull()
  })

  it('moves first focus in the panel to the tabbable day', async () => {
    const { fixture, host, open, day } = await render(SingleHost)
    host.date.set(D(2026, 1, 20))
    await fixture.whenStable()
    const panel = await open()
    const first = panel.querySelector('button') as HTMLButtonElement
    first.focus()
    expect(document.activeElement).toBe(day('2026-01-20'))
  })

  it('Alt+ArrowDown in the input opens the calendar', async () => {
    const { fixture, input } = await render(SingleHost)
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }))
    await fixture.whenStable()
    expect(document.querySelector('[data-slot="popover-content"]')).not.toBeNull()
  })

  it('presets pick and close', async () => {
    const { fixture, host, open } = await render(SingleHost)
    const panel = await open()
    const presets = panel.querySelector('[data-slot="date-picker-presets"]')!
    expect(presets.getAttribute('role')).toBe('group')
    ;(presets.querySelector('button') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(host.date()).toEqual(D(2026, 1, 1))
    expect(document.querySelector('[data-slot="popover-content"]')).toBeNull()
  })

  it('range: the second end closes; text shows both', async () => {
    const { fixture, host, open, day, input } = await render(RangeHost)
    host.range.set({ from: D(2026, 1, 5), to: null })
    await fixture.whenStable()
    expect(input.value).toBe('01/05/2026 – ')
    await open()
    day('2026-01-12').click()
    await fixture.whenStable()
    expect(host.range()).toEqual({ from: D(2026, 1, 5), to: D(2026, 1, 12) })
    expect(input.value).toBe('01/05/2026 – 01/12/2026')
    expect(document.querySelector('[data-slot="popover-content"]')).toBeNull()
    await open()
    day('2026-01-20').click()
    await fixture.whenStable()
    expect(host.range()).toEqual({ from: D(2026, 1, 20), to: null })
    expect(document.querySelector('[data-slot="popover-content"]')).not.toBeNull()
  })

  it('range: typed text, swapped ends are put in order', async () => {
    const { host, type, input } = await render(RangeHost)
    expect(input.placeholder).toBe('MM/DD/YYYY – MM/DD/YYYY')
    await type('3/9/2026 - 3/2/2026')
    expect(host.range()).toEqual({ from: D(2026, 3, 2), to: D(2026, 3, 9) })
  })

  it('range: two months on wide screens, one on narrow, input overrides', async () => {
    const { fixture, host, open } = await render(RangeHost)
    const months = () => document.querySelectorAll('[data-slot="popover-content"] [role="grid"]').length
    const media = (matches: boolean) =>
      Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches }) })
    media(true)
    await open()
    expect(months()).toBe(2)
    ;(document.querySelector('[data-slot="popover-content"]') as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    )
    await fixture.whenStable()
    media(false)
    await open()
    expect(months()).toBe(1)
    host.months.set(2)
    await fixture.whenStable()
    expect(months()).toBe(2)
    delete (window as { matchMedia?: unknown }).matchMedia
  })

  it('reactive forms: value, disabled, touched', async () => {
    const { fixture, host, input, trigger, type } = await render(FormHost)
    expect(input.value).toBe('03/04/2026')
    await type('3/5/2026')
    expect(host.control.value).toEqual(D(2026, 3, 5))
    input.dispatchEvent(new FocusEvent('blur'))
    expect(host.control.touched).toBe(true)
    host.control.disable()
    await fixture.whenStable()
    expect(input.disabled).toBe(true)
    expect(trigger.disabled).toBe(true)
  })

  it('signal forms: both ways and disabled', async () => {
    const { fixture, host, input, type } = await render(SignalHost)
    host.model.set({ start: D(2026, 7, 1) })
    await fixture.whenStable()
    expect(input.value).toBe('07/01/2026')
    await type('7/2/2026')
    expect(host.model().start).toEqual(D(2026, 7, 2))
    host.off.set(true)
    await fixture.whenStable()
    expect(input.disabled).toBe(true)
  })

  it('renders on the server without window', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] })
    const { input } = await render(RangeHost)
    expect(input).not.toBeNull()
  })

  it('has no axe violations, closed and open', async () => {
    const { el, open } = await render(SingleHost)
    await expect(el).toHaveNoViolations()
    const panel = await open()
    await expect(panel).toHaveNoViolations()
  })
})
