import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvContextMeter } from '@inlaylab/ivorie/context-meter'

@Component({
  imports: [IvContextMeter],
  template: `<iv-context-meter [used]="used()" [max]="200000" [breakdown]="breakdown" class="extra" />`,
})
class Host {
  used = signal(84_000)
  breakdown = [
    { label: 'Input', tokens: 61_000 },
    { label: 'Output', tokens: 23_000 },
  ]
}

async function render(used = 84_000) {
  const fixture = TestBed.createComponent(Host)
  fixture.componentInstance.used.set(used)
  await fixture.whenStable()
  const trigger = fixture.nativeElement.querySelector('[data-slot="context-meter"]') as HTMLButtonElement
  return { fixture, trigger }
}

describe('IvContextMeter', () => {
  it('is a small button with the share of the window used, named for screen readers', async () => {
    const { trigger, fixture } = await render()
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.getAttribute('aria-label')).toBe('Context: 42% used')
    expect(trigger.textContent!.trim()).toBe('42%')
    expect(trigger.dataset['status']).toBe('good')
    expect(trigger.classList).toContain('extra')
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('draws a ring filled to the share', async () => {
    const ring = (await render()).trigger.querySelector('svg[aria-hidden="true"] circle:last-child')!
    expect(ring.getAttribute('stroke-dasharray')).toBe('42 100')
  })

  it('warns from 75% and turns bad from 90%', async () => {
    expect((await render(160_000)).trigger.dataset['status']).toBe('warn')
    expect((await render(190_000)).trigger.dataset['status']).toBe('bad')
  })

  it('opens a card with the meter and the breakdown in compact numbers', async () => {
    const { trigger, fixture } = await render()
    trigger.dispatchEvent(new FocusEvent('focus'))
    await new Promise((r) => setTimeout(r, 250))
    await fixture.whenStable()
    const card = document.querySelector('[data-slot="hover-card-content"]')!
    expect(card.querySelector('[role="meter"]')!.getAttribute('aria-valuetext')).toBe('84K of 200K tokens')
    expect(card.textContent).toContain('Input')
    expect(card.textContent).toContain('61K')
  })
})
