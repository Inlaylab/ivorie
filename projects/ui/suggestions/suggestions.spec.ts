import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions'

@Component({
  imports: [IV_SUGGESTIONS_IMPORTS],
  template: `
    <iv-suggestions (pick)="picked = $event" class="extra">
      <button ivSuggestion>Summarize last week</button>
      <button ivSuggestion value="Draft notes for 2.4">Release notes</button>
    </iv-suggestions>
  `,
})
class Host {
  picked = ''
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('IvSuggestions', () => {
  it('is a labelled group of chip buttons that scrolls sideways', async () => {
    const { el } = await render()
    const group = el.querySelector('[data-slot="suggestions"]') as HTMLElement
    expect([group.getAttribute('role'), group.getAttribute('aria-label')]).toEqual(['group', 'Suggestions'])
    expect(group.classList).toContain('overflow-x-auto')
    expect(group.classList).toContain('extra')
    const chips = el.querySelectorAll('button[data-slot="suggestion"]')
    expect(chips.length).toBe(2)
    expect(chips[0].getAttribute('type')).toBe('button')
    await expect(el).toHaveNoViolations()
  })

  it('a click emits its text, or its value when set', async () => {
    const { el, fixture } = await render()
    const [a, b] = el.querySelectorAll('button')
    a.click()
    expect(fixture.componentInstance.picked).toBe('Summarize last week')
    b.click()
    expect(fixture.componentInstance.picked).toBe('Draft notes for 2.4')
  })
})
