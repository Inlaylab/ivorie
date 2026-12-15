import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_MARKER_IMPORTS, MarkerVariants, markerVariants } from '@inlaylab/ivorie/marker'

@Component({
  imports: [IV_MARKER_IMPORTS],
  template: `
    <iv-marker id="m" class="my-2" [variant]="variant()">
      <iv-marker-icon>•</iv-marker-icon>
      <iv-marker-content>Today</iv-marker-content>
    </iv-marker>
    <p ivMarker id="p" variant="border"><iv-marker-content>New messages</iv-marker-content></p>
  `,
})
class Host {
  variant = signal<NonNullable<MarkerVariants['variant']>>('default')
}

describe('IvMarker', () => {
  it('exports its variants', () => {
    expect(markerVariants({ variant: 'separator' })).toContain('cn-marker-variant-separator')
  })

  it('renders its parts, follows the variant, merges classes, and works on any element', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const m = el.querySelector('#m') as HTMLElement
    expect(m.dataset['slot']).toBe('marker')
    expect(m.dataset['variant']).toBe('default')
    expect(m.classList).toContain('my-2')
    expect(el.querySelector('[data-slot="marker-icon"]')!.getAttribute('aria-hidden')).toBe('true')
    expect(el.querySelector('[data-slot="marker-content"]')!.textContent).toBe('Today')
    fixture.componentInstance.variant.set('separator')
    await fixture.whenStable()
    expect(m.classList).toContain('cn-marker-variant-separator')
    const p = el.querySelector('#p') as HTMLElement
    expect(p.dataset['slot']).toBe('marker')
    expect(p.classList).toContain('cn-marker-variant-border')
    await expect(el).toHaveNoViolations()
  })
})
