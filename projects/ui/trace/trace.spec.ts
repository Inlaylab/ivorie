import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace'

@Component({
  imports: [IV_TRACE_IMPORTS],
  template: `
    <iv-trace class="gap-1">
      <iv-trace-line status="running">
        <iv-trace-icon>•</iv-trace-icon>
        <iv-trace-title>Reading files</iv-trace-title>
        <iv-trace-description>2s</iv-trace-description>
      </iv-trace-line>
      <iv-trace-collapsible>
        <button ivTraceCollapsibleTrigger>
          <iv-trace-line><iv-trace-title>Thought for 4s</iv-trace-title></iv-trace-line>
        </button>
        <iv-trace-collapsible-content>The user wants a summary.</iv-trace-collapsible-content>
      </iv-trace-collapsible>
    </iv-trace>
  `,
})
class Host {}

describe('IvTrace', () => {
  it('marks up steps with a status, a hidden icon, a title and a description', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const line = el.querySelector('[data-slot="trace-line"]') as HTMLElement
    expect(line.dataset['status']).toBe('running')
    expect(el.querySelector('[data-slot="trace-icon"]')!.getAttribute('aria-hidden')).toBe('true')
    expect(el.querySelector('[data-slot="trace"]')!.classList).toContain('gap-1')
    expect(el.querySelector('[data-slot="trace-description"]')!.textContent).toBe('2s')
    await expect(el).toHaveNoViolations()
  })

  it('opens and closes the details from its trigger', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const trigger = el.querySelector('[data-slot="trace-collapsible-trigger"]') as HTMLButtonElement
    const content = el.querySelector('[data-slot="trace-collapsible-content"]') as HTMLElement
    expect([trigger.type, trigger.getAttribute('aria-expanded'), trigger.getAttribute('aria-controls')]).toEqual([
      'button',
      'false',
      content.id,
    ])
    expect(content.hasAttribute('inert')).toBe(true)
    expect(trigger.querySelector('[data-slot="trace-icon"] svg')).not.toBeNull()
    trigger.click()
    await fixture.whenStable()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect([content.dataset['state'], content.hasAttribute('inert')]).toEqual(['open', false])
    await expect(el).toHaveNoViolations()
  })
})
