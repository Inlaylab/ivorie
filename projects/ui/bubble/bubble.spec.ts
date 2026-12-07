import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { BubbleVariants, IV_BUBBLE_IMPORTS, bubbleVariants } from '@inlaylab/ivorie/bubble'

@Component({
  imports: [IV_BUBBLE_IMPORTS],
  template: `
    <iv-bubble-group>
      <iv-bubble id="b" class="max-w-sm" [variant]="variant()" [align]="align()">
        <iv-bubble-content>Can you summarize the release notes?</iv-bubble-content>
        <iv-bubble-reactions id="r" side="top" align="start"><span aria-label="1 thumbs up">👍 1</span></iv-bubble-reactions>
      </iv-bubble>
      <iv-bubble><button ivBubbleContent type="button">Try again</button></iv-bubble>
    </iv-bubble-group>
  `,
})
class Host {
  variant = signal<NonNullable<BubbleVariants['variant']>>('default')
  align = signal<'start' | 'end'>('start')
}

describe('IvBubble', () => {
  it('exports its variants', () => {
    expect(bubbleVariants({ variant: 'tinted' })).toContain('cn-bubble-variant-tinted')
  })

  it('renders its parts with slots, variant, align and merged classes', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    for (const slot of ['bubble-group', 'bubble', 'bubble-content', 'bubble-reactions']) {
      expect(el.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull()
    }
    const b = el.querySelector('#b') as HTMLElement
    expect(b.dataset['variant']).toBe('default')
    expect(b.dataset['align']).toBe('start')
    expect(b.classList).toContain('max-w-sm')
    fixture.componentInstance.variant.set('outline')
    fixture.componentInstance.align.set('end')
    await fixture.whenStable()
    expect(b.classList).toContain('cn-bubble-variant-outline')
    expect(b.dataset['align']).toBe('end')
    const r = el.querySelector('#r') as HTMLElement
    expect([r.dataset['side'], r.dataset['align']]).toEqual(['top', 'start'])
    expect(r.classList).toContain('cn-bubble-reactions-side-top')
    expect(el.querySelector('button')!.dataset['slot']).toBe('bubble-content')
    await expect(el).toHaveNoViolations()
  })
})

describe('align', () => {
  @Component({ imports: [IV_BUBBLE_IMPORTS], template: `<iv-bubble align="end" />` })
  class Host {}

  it('stays off the element, where it would right-align the text', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement.querySelector('iv-bubble') as HTMLElement
    expect(el.dataset['align']).toBe('end')
    expect(el.hasAttribute('align')).toBe(false)
  })
})
