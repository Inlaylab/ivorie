import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { PAGE, releases } from './data'
import { Changelog01, meta } from './changelog-01'

async function render() {
  const fixture = TestBed.createComponent(Changelog01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const all = (s: string) => [...el.querySelectorAll<HTMLElement>(s)]
  const click = async (text: string) => {
    const hit = all('button').find((b) => b.textContent!.trim() === text)
    if (!hit) throw new Error('no button ' + text)
    hit.click()
    await fixture.whenStable()
  }
  const type = async (id: string, value: string) => {
    const field = el.querySelector<HTMLInputElement>('#' + id)
    if (!field) throw new Error('no field #' + id)
    field.value = value
    field.dispatchEvent(new Event('input'))
    field.dispatchEvent(new Event('change'))
    field.dispatchEvent(new Event('blur'))
    await fixture.whenStable()
  }
  const errors = () => all('[data-slot="field-error"]:not(:empty)').length
  return { fixture, el, all, click, type, errors }
}

describe('changelog-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Changelog 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows the newest releases and loads older ones', async () => {
    const { all, click } = await render()
    expect(all('article').length).toBe(PAGE)
    await click('Show older releases')
    expect(all('article').length).toBe(releases.length)
  })

  it('filters changes by type and drops releases with none', async () => {
    const { all, click } = await render()
    await click('Show older releases')
    await click('Fixed')
    const fixed = releases.flatMap((r) => r.changes).filter((c) => c.type === 'Fixed')
    expect(all('[data-testid="change"]').length).toBe(fixed.length)
    expect(all('article').length).toBe(releases.filter((r) => r.changes.some((c) => c.type === 'Fixed')).length)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
