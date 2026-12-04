// Angular Signal Forms ([formField]) drive Ivorie controls through their ControlValueAccessor.
import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormField, disabled, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IvCheckbox } from '@inlaylab/ivorie/checkbox'
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select'
import { IvSlider } from '@inlaylab/ivorie/slider'
import { IvSwitch } from '@inlaylab/ivorie/switch'

@Component({
  imports: [FormField, IvCheckbox, IvSwitch, IvSlider, IV_SELECT_IMPORTS],
  template: `
    <iv-checkbox aria-label="Agree" [formField]="f.agree" />
    <iv-switch aria-label="Alerts" [formField]="f.alerts" />
    <iv-slider aria-label="Volume" [formField]="f.volume" />
    <iv-select [formField]="f.fruit">
      <iv-select-trigger aria-label="Fruit" />
      <iv-select-content>
        <iv-select-item value="apple">Apple</iv-select-item>
        <iv-select-item value="banana">Banana</iv-select-item>
      </iv-select-content>
    </iv-select>
  `,
})
class Host {
  model = signal({ agree: false, alerts: false, volume: [50] as number[] | null, fruit: null as string | null })
  off = signal(false)
  f = form(this.model, (p) => {
    for (const path of [p.agree, p.alerts, p.volume, p.fruit]) disabled(path as typeof p.agree, { when: () => this.off() })
  })
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el: HTMLElement = fixture.nativeElement
  const q = (s: string) => el.querySelector<HTMLElement>(s)!
  return { fixture, el, host: fixture.componentInstance, box: q('[data-slot="checkbox"]'), sw: q('[role="switch"]'), thumb: q('[role="slider"]'), trigger: q('[data-slot="select-trigger"]') }
}

describe('Signal Forms', () => {
  it('model → view', async () => {
    const { fixture, host, box, sw, thumb, trigger } = await render()
    host.model.set({ agree: true, alerts: true, volume: [30], fruit: 'banana' })
    await fixture.whenStable()
    expect(box.getAttribute('aria-checked')).toBe('true')
    expect(sw.getAttribute('aria-checked')).toBe('true')
    expect(thumb.getAttribute('aria-valuenow')).toBe('30')
    expect(trigger.textContent).toContain('Banana')
  })

  it('view → model', async () => {
    const { fixture, host, box, sw, thumb, trigger } = await render()
    box.click()
    sw.click()
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    trigger.click()
    await fixture.whenStable()
    const item = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent!.includes('Apple'))!
    item.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0 }))
    item.click()
    await fixture.whenStable()
    expect(host.model()).toEqual({ agree: true, alerts: true, volume: [51], fruit: 'apple' })
  })

  it('disabled', async () => {
    const { fixture, host, box, sw, thumb, trigger } = await render()
    host.off.set(true)
    await fixture.whenStable()
    expect((box as HTMLButtonElement).disabled).toBe(true)
    expect((sw as HTMLButtonElement).disabled).toBe(true)
    expect((trigger as HTMLButtonElement).disabled).toBe(true)
    expect(thumb.closest('[data-disabled]')).not.toBeNull()
  })

  it('touched after blur', async () => {
    const { fixture, host, box, sw } = await render()
    for (const [control, field] of [[box, host.f.agree], [sw, host.f.alerts]] as const) {
      expect(field().touched()).toBe(false)
      control.dispatchEvent(new FocusEvent('focus'))
      control.dispatchEvent(new FocusEvent('blur'))
      control.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      await fixture.whenStable()
      expect(field().touched()).toBe(true)
    }
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})
