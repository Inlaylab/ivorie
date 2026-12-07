import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvShimmer } from '@inlaylab/ivorie/shimmer'

@Component({
  imports: [IvShimmer],
  template: `<iv-shimmer [active]="active()" [duration]="3" class="text-sm">Thinking…</iv-shimmer>`,
})
class Host {
  active = signal(true)
}

describe('IvShimmer', () => {
  it('shimmers its text while active, at the given speed; the text stays readable', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement.querySelector('[data-slot="shimmer"]') as HTMLElement
    expect(el.textContent).toBe('Thinking…')
    expect(el.classList).toContain('shimmer')
    expect(el.classList).toContain('text-sm')
    expect(el.style.getPropertyValue('--shimmer-duration')).toBe('3s')
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('shows plain text when not active', async () => {
    const fixture = TestBed.createComponent(Host)
    fixture.componentInstance.active.set(false)
    await fixture.whenStable()
    const el = fixture.nativeElement.querySelector('[data-slot="shimmer"]') as HTMLElement
    expect(el.classList).not.toContain('shimmer')
    expect(el.hasAttribute('data-active')).toBe(false)
  })
})
