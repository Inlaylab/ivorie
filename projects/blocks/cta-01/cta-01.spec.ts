import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Cta01, meta } from './cta-01'

async function render() {
  const fixture = TestBed.createComponent(Cta01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: Element) => {
    ;(target as HTMLElement).click()
    await fixture.whenStable()
  }
  return { fixture, el, click }
}

describe('cta-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('CTA 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('offers sign-up, docs and the install command', async () => {
    const { el } = await render()
    expect([...el.querySelectorAll('a')].map((a) => a.textContent!.trim())).toEqual(['Create an account', 'Read the docs'])
    expect(el.querySelector('code')!.textContent).toContain('npm install -g @acme/cli')
    expect(el.querySelector('button')!.getAttribute('aria-label')).toBe('Copy install command')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
