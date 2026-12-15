import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_SOURCES_IMPORTS, IvSource } from '@inlaylab/ivorie/sources'

@Component({
  imports: [IV_SOURCES_IMPORTS],
  template: `<p>Errors rose on Monday.<iv-citation [source]="sources[0]" index="1" /></p><iv-sources [sources]="sources" />`,
})
class Host {
  sources: IvSource[] = [{ title: 'Incident report', url: 'https://www.example.com/report', snippet: 'A bad deploy.' }]
}

describe('IvSources', () => {
  it('its toggle is at least a 24px target (WCAG 2.5.8)', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    expect((fixture.nativeElement as HTMLElement).querySelector('button')!.className).toContain('min-h-6')
  })

  it('folds the list behind a count and names each citation', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const button = el.querySelector('button')!
    expect(button.textContent).toContain('1 source')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(el.querySelector('ol a')!.textContent).toContain('example.com')
    const cite = el.querySelector('[data-slot="citation"] a')!
    expect(cite.getAttribute('aria-label')).toBe('Source 1: Incident report')
    expect(cite.getAttribute('href')).toBe('https://www.example.com/report')
    await expect(el).toHaveNoViolations()
  })
})
