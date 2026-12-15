import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { AttachmentState, IV_ATTACHMENT_IMPORTS, attachmentVariants } from '@inlaylab/ivorie/attachment'

@Component({
  imports: [IV_ATTACHMENT_IMPORTS],
  template: `
    <iv-attachment-group>
      <iv-attachment id="a" class="w-64" [state]="state()" size="sm">
        <iv-attachment-media><span aria-hidden="true">PDF</span></iv-attachment-media>
        <iv-attachment-content>
          <iv-attachment-title>q3-report.pdf</iv-attachment-title>
          <iv-attachment-description>2.4 MB</iv-attachment-description>
        </iv-attachment-content>
        <iv-attachment-actions>
          <button ivAttachmentAction id="remove" aria-label="Remove q3-report.pdf">x</button>
        </iv-attachment-actions>
        <button ivAttachmentTrigger id="open" aria-label="Open q3-report.pdf"></button>
      </iv-attachment>
      <iv-attachment orientation="vertical">
        <iv-attachment-media variant="image"><img src="data:," alt="Screenshot" /></iv-attachment-media>
        <a ivAttachmentTrigger id="link" href="#file">Screenshot</a>
      </iv-attachment>
    </iv-attachment-group>
  `,
})
class Host {
  state = signal<AttachmentState>('done')
}

describe('IvAttachment', () => {
  it('exports its variants', () => {
    expect(attachmentVariants({ size: 'xs', orientation: 'vertical' })).toContain('cn-attachment-size-xs')
  })

  it('renders its parts with slots, state, size and orientation', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    for (const slot of [
      'attachment-group', 'attachment', 'attachment-media', 'attachment-content', 'attachment-title',
      'attachment-description', 'attachment-actions', 'attachment-action', 'attachment-trigger',
    ]) {
      expect(el.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull()
    }
    const a = el.querySelector('#a') as HTMLElement
    expect([a.dataset['state'], a.dataset['size'], a.dataset['orientation']]).toEqual(['done', 'sm', 'horizontal'])
    expect(a.classList).toContain('w-64')
    fixture.componentInstance.state.set('error')
    await fixture.whenStable()
    expect(a.dataset['state']).toBe('error')
    expect(el.querySelector('[data-variant="image"]')).not.toBeNull()
    await expect(el).toHaveNoViolations()
  })

  it('makes the action a ghost icon button and gives a button trigger type="button", not a link', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const remove = el.querySelector('#remove') as HTMLButtonElement
    expect(remove.type).toBe('button')
    expect(remove.classList).toContain('cn-button-variant-ghost')
    expect(remove.classList).toContain('cn-button-size-icon-xs')
    expect((el.querySelector('#open') as HTMLButtonElement).type).toBe('button')
    expect(el.querySelector('#link')!.hasAttribute('type')).toBe(false)
  })
})
