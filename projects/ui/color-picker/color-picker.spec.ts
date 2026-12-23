import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IV_COLOR_PICKER_IMPORTS } from '@inlaylab/ivorie/color-picker'

@Component({
  imports: [IV_COLOR_PICKER_IMPORTS],
  template: `
    <iv-color-picker
      aria-label="Brand color"
      class="extra"
      [(value)]="value"
      [format]="format()"
      [swatches]="swatches"
      [disabled]="off()"
    />
  `,
})
class Host {
  value = signal<string | null>('#ff0000')
  format = signal<'hex' | 'oklch'>('hex')
  off = signal(false)
  swatches = ['#ef4444', '#3b82f6', '#22c55e']
}

@Component({
  imports: [IV_COLOR_PICKER_IMPORTS, FormsModule],
  template: `<iv-color-picker aria-label="Color" [(ngModel)]="color" />`,
})
class NgModelHost {
  color = '#3b82f6'
}

@Component({
  imports: [IV_COLOR_PICKER_IMPORTS, ReactiveFormsModule],
  template: `<iv-color-picker aria-label="Color" [formControl]="control" />`,
})
class ReactiveHost {
  control = new FormControl<string | null>('#00ff00')
}

@Component({
  imports: [IV_COLOR_PICKER_IMPORTS, FormField],
  template: `<iv-color-picker aria-label="Color" [formField]="f.color" />`,
})
class SignalHost {
  model = signal({ color: '#0000ff' })
  off = signal(false)
  f = form(this.model, (p) => disabled(p.color, { when: () => this.off() }))
}

@Component({
  imports: [IV_COLOR_PICKER_IMPORTS, FormsModule],
  template: `<iv-color-picker-trigger aria-label="Accent" [(ngModel)]="color" />`,
})
class TriggerHost {
  color = '#ff0000'
}

const key = (el: Element, k: string, shiftKey = false) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }))

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const el: HTMLElement = fixture.nativeElement
  const q = <E extends HTMLElement = HTMLElement>(s: string) => el.querySelector<E>(s)!
  return {
    fixture,
    el,
    host: fixture.componentInstance,
    root: q('[data-slot="color-picker"]'),
    area: q('[data-slot="color-picker-area"]'),
    thumb: q('[data-slot="color-picker-thumb"]'),
    hue: () => q('.cn-color-picker-hue [role="slider"]'),
    alpha: () => q('.cn-color-picker-alpha [role="slider"]'),
    hex: q<HTMLInputElement>('[data-slot="color-picker-hex"]'),
    oklch: q<HTMLInputElement>('[data-slot="color-picker-oklch"]'),
  }
}

function commit(input: HTMLInputElement, text: string) {
  input.value = text
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

afterEach(() => {
  delete (window as { EyeDropper?: unknown }).EyeDropper
})

describe('IvColorPicker', () => {
  it('renders a 2D area, hue and alpha sliders, hex and oklch fields', async () => {
    const { root, thumb, hue, alpha, hex, oklch, el } = await render(Host)
    expect(root.getAttribute('role')).toBe('group')
    expect(root.classList).toContain('extra')
    expect(thumb.getAttribute('role')).toBe('slider')
    expect(thumb.getAttribute('aria-roledescription')).toBe('2D slider')
    expect(thumb.getAttribute('aria-valuetext')).toBe('Saturation 100%, brightness 100%')
    expect(hue().getAttribute('aria-label')).toBe('Hue')
    expect(hue().getAttribute('aria-valuenow')).toBe('0')
    expect(alpha().getAttribute('aria-label')).toBe('Alpha')
    expect(alpha().getAttribute('aria-valuenow')).toBe('100')
    expect(hex.value).toBe('#ff0000')
    expect(oklch.value).toBe('oklch(0.628 0.258 29.23)')
    await expect(el).toHaveNoViolations()
  })

  it('area keys: arrows move by 1, Shift by 10, Home and End jump', async () => {
    const { fixture, host, thumb } = await render(Host)
    key(thumb, 'ArrowLeft')
    await fixture.whenStable()
    expect(thumb.getAttribute('aria-valuetext')).toBe('Saturation 99%, brightness 100%')
    key(thumb, 'ArrowDown', true)
    await fixture.whenStable()
    expect(thumb.getAttribute('aria-valuetext')).toBe('Saturation 99%, brightness 90%')
    expect(host.value()).toBe('#e60202')
    key(thumb, 'Home')
    await fixture.whenStable()
    expect(host.value()).toBe('#e6e6e6')
  })

  it('area pointer: press and drag pick saturation and brightness', async () => {
    const { fixture, host, area, thumb } = await render(Host)
    area.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 }) as DOMRect
    area.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100, clientY: 50, button: 0, bubbles: true }))
    await fixture.whenStable()
    expect(thumb.getAttribute('aria-valuetext')).toBe('Saturation 50%, brightness 50%')
    area.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: -20, bubbles: true }))
    await fixture.whenStable()
    expect(host.value()).toBe('#ff0000')
    area.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    area.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 100, bubbles: true }))
    await fixture.whenStable()
    expect(host.value()).toBe('#ff0000')
  })

  it('hue keeps saturation and brightness; alpha adds the alpha byte', async () => {
    const { fixture, host, hue, alpha } = await render(Host)
    key(hue(), 'End')
    await fixture.whenStable()
    expect(host.value()).toBe('#ff0000')
    key(hue(), 'Home')
    for (let i = 0; i < 120; i++) key(hue(), 'ArrowRight')
    await fixture.whenStable()
    expect(host.value()).toBe('#00ff00')
    key(alpha(), 'PageDown')
    await fixture.whenStable()
    expect(host.value()).toBe('#00ff00e6')
  })

  it('keeps the hue when the color turns gray', async () => {
    const { fixture, host, hue, thumb } = await render(Host)
    host.value.set('#0000ff')
    await fixture.whenStable()
    key(thumb, 'Home')
    await fixture.whenStable()
    expect(host.value()).toBe('#ffffff')
    expect(hue().getAttribute('aria-valuenow')).toBe('240')
  })

  it('hex and oklch fields commit valid text and revert invalid text', async () => {
    const { fixture, host, hex, oklch } = await render(Host)
    commit(hex, '#3B82F6')
    await fixture.whenStable()
    expect(host.value()).toBe('#3b82f6')
    expect(hex.value).toBe('#3b82f6')
    commit(hex, 'nope')
    await fixture.whenStable()
    expect(hex.value).toBe('#3b82f6')
    expect(host.value()).toBe('#3b82f6')
    commit(oklch, 'oklch(0.628 0.2577 29.23)')
    await fixture.whenStable()
    expect(host.value()).toBe('#ff0000')
    commit(oklch, 'oklch(1 2)')
    await fixture.whenStable()
    expect(oklch.value).toBe('oklch(0.628 0.258 29.23)')
  })

  it('format oklch writes oklch strings', async () => {
    const { fixture, host, thumb } = await render(Host)
    host.format.set('oklch')
    host.value.set('oklch(0.628 0.258 29.23)')
    await fixture.whenStable()
    key(thumb, 'ArrowDown', true)
    await fixture.whenStable()
    expect(host.value()).toMatch(/^oklch\(0\.5\d+ 0\.2\d+ 29\.\d+\)$/)
  })

  it('swatches set the color and show which one is picked', async () => {
    const { fixture, host, el } = await render(Host)
    const swatches = [...el.querySelectorAll<HTMLButtonElement>('[data-slot="color-picker-swatch"]')]
    expect(swatches.map((s) => s.getAttribute('aria-label'))).toEqual(['#ef4444', '#3b82f6', '#22c55e'])
    swatches[1].click()
    await fixture.whenStable()
    expect(host.value()).toBe('#3b82f6')
    expect(swatches[1].getAttribute('aria-pressed')).toBe('true')
    expect(swatches[0].getAttribute('aria-pressed')).toBe('false')
  })

  it('shows the eye dropper only when the browser has one', async () => {
    expect((await render(Host)).el.querySelector('[data-slot="color-picker-eye-dropper"]')).toBeNull()
    const open = vi.fn().mockResolvedValue({ sRGBHex: '#123456' })
    ;(window as { EyeDropper?: unknown }).EyeDropper = class {
      open = open
    }
    const { fixture, host, el } = await render(Host)
    const button = el.querySelector<HTMLButtonElement>('[data-slot="color-picker-eye-dropper"]')!
    expect(button.getAttribute('aria-label')).toBe('Pick a color from the screen')
    button.click()
    await fixture.whenStable()
    await Promise.resolve()
    await fixture.whenStable()
    expect(open).toHaveBeenCalled()
    expect(host.value()).toBe('#123456')
  })

  it('disabled: no tab stops and keys do nothing', async () => {
    const { fixture, host, thumb, hex, root } = await render(Host)
    host.off.set(true)
    await fixture.whenStable()
    expect(thumb.getAttribute('tabindex')).toBeNull()
    expect(thumb.getAttribute('aria-disabled')).toBe('true')
    expect(hex.disabled).toBe(true)
    expect(root.hasAttribute('data-disabled')).toBe(true)
    key(thumb, 'ArrowLeft')
    await fixture.whenStable()
    expect(host.value()).toBe('#ff0000')
  })
})

describe('IvColorPicker forms', () => {
  it('ngModel: model to view and view to model', async () => {
    const { fixture, host, hex, thumb } = await render(NgModelHost)
    await fixture.whenStable()
    expect(hex.value).toBe('#3b82f6')
    key(thumb, 'End')
    await fixture.whenStable()
    expect(host.color).not.toBe('#3b82f6')
    expect(host.color).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('reactive forms: writeValue does not emit, disabled state applies', async () => {
    const { fixture, host, hex, thumb } = await render(ReactiveHost)
    const changes: unknown[] = []
    host.control.valueChanges.subscribe((v) => changes.push(v))
    host.control.setValue('#112233')
    await fixture.whenStable()
    expect(hex.value).toBe('#112233')
    expect(changes).toEqual(['#112233'])
    commit(hex, '#445566')
    await fixture.whenStable()
    expect(host.control.value).toBe('#445566')
    host.control.disable()
    await fixture.whenStable()
    expect(thumb.getAttribute('tabindex')).toBeNull()
    expect(hex.disabled).toBe(true)
  })

  it('marks touched when focus leaves', async () => {
    const { fixture, host, thumb } = await render(ReactiveHost)
    thumb.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    await fixture.whenStable()
    expect(host.control.touched).toBe(true)
  })

  it('signal forms: model to view, view to model, disabled', async () => {
    const { fixture, host, hex, el } = await render(SignalHost)
    expect(hex.value).toBe('#0000ff')
    host.model.set({ color: '#abcdef' })
    await fixture.whenStable()
    expect(hex.value).toBe('#abcdef')
    commit(hex, '#fedcba')
    await fixture.whenStable()
    expect(host.model().color).toBe('#fedcba')
    host.off.set(true)
    await fixture.whenStable()
    expect(hex.disabled).toBe(true)
    await expect(el).toHaveNoViolations()
  })
})

describe('IvColorPickerTrigger', () => {
  it('a swatch button opens the picker in a popover and writes the form value', async () => {
    const { fixture, host, el } = await render(TriggerHost)
    const button = el.querySelector<HTMLButtonElement>('[data-slot="color-picker-trigger"]')!
    expect(button.getAttribute('aria-label')).toBe('Accent, #ff0000')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')
    expect(button.textContent).toContain('#ff0000')
    await expect(el).toHaveNoViolations()
    button.click()
    await fixture.whenStable()
    const hex = document.querySelector<HTMLInputElement>('[data-slot="popover-content"] [data-slot="color-picker-hex"]')!
    expect(hex.value).toBe('#ff0000')
    commit(hex, '#00ff00')
    await fixture.whenStable()
    expect(host.color).toBe('#00ff00')
    expect(button.textContent).toContain('#00ff00')
  })
})
