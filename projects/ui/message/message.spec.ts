import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message'

@Component({
  imports: [IV_MESSAGE_IMPORTS],
  template: `
    <iv-message-group>
      <iv-message id="m" class="gap-3" [align]="align()">
        <iv-message-avatar><span aria-hidden="true">MR</span></iv-message-avatar>
        <iv-message-content>
          <iv-message-header>Maya Ross</iv-message-header>
          <p>Shipping the fix today.</p>
          <iv-message-footer>9:41</iv-message-footer>
        </iv-message-content>
      </iv-message>
    </iv-message-group>
  `,
})
class Host {
  align = signal<'start' | 'end'>('start')
}

describe('IvMessage', () => {
  it('renders its parts with slots, align and merged classes', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    for (const slot of ['message-group', 'message', 'message-avatar', 'message-content', 'message-header', 'message-footer']) {
      expect(el.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull()
    }
    const m = el.querySelector('#m') as HTMLElement
    expect(m.dataset['align']).toBe('start')
    expect(m.classList).toContain('gap-3')
    expect(m.classList).toContain('cn-message')
    fixture.componentInstance.align.set('end')
    await fixture.whenStable()
    expect(m.dataset['align']).toBe('end')
    await expect(el).toHaveNoViolations()
  })
})

describe('align', () => {
  @Component({ imports: [IV_MESSAGE_IMPORTS], template: `<iv-message align="end" />` })
  class Host {}

  it('stays off the element, where it would right-align the text', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement.querySelector('iv-message') as HTMLElement
    expect(el.dataset['align']).toBe('end')
    expect(el.hasAttribute('align')).toBe(false)
  })
})
