import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Onboarding02, meta } from './onboarding-02'

async function render() {
  const fixture = TestBed.createComponent(Onboarding02)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (text: string) => {
    ;[...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.includes(text))!.click()
    await fixture.whenStable()
  }
  return { el, click }
}

describe('onboarding-02', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Onboarding 02')
  })

  it('counts tasks as they are done', async () => {
    const { el, click } = await render()
    expect(el.textContent).toContain('1 of 4')
    await expect(el).toHaveNoViolations()
    await click('New project')
    expect(el.textContent).toContain('2 of 4')
    expect(el.querySelector('[data-slot="progress"]')!.getAttribute('aria-valuenow')).toBe('50')
  })

  it('can be skipped and shown again', async () => {
    const { el, click } = await render()
    await click('Skip for now')
    expect(el.querySelector('ul')).toBeNull()
    await click('Show checklist')
    expect(el.querySelector('ul')).not.toBeNull()
  })
})
