import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvReasoning } from '@inlaylab/ivorie/reasoning'

@Component({
  imports: [IvReasoning],
  template: `<iv-reasoning [streaming]="streaming()" [duration]="duration()">Checking the logs.</iv-reasoning>`,
})
class Host {
  streaming = signal(true)
  duration = signal<number | undefined>(undefined)
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  return { fixture, el, button: el.querySelector('button')! }
}

describe('IvReasoning', () => {
  it('is open while it streams and folds when done', async () => {
    const { fixture, el, button } = await render()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.textContent).toContain('Thinking')
    fixture.componentInstance.streaming.set(false)
    await fixture.whenStable()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.textContent).toContain('Thought for 1s')
    await expect(el).toHaveNoViolations()
  })

  it('its toggle is at least a 24px target (WCAG 2.5.8)', async () => {
    const { button } = await render()
    expect(button.className).toContain('min-h-6')
  })

  it('shows the given duration, and a click opens it again', async () => {
    const { fixture, button } = await render()
    fixture.componentInstance.duration.set(12)
    fixture.componentInstance.streaming.set(false)
    await fixture.whenStable()
    expect(button.textContent).toContain('Thought for 12s')
    button.click()
    await fixture.whenStable()
    expect(button.getAttribute('aria-expanded')).toBe('true')
  })
})
