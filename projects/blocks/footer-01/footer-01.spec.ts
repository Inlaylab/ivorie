import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { columns } from './data'
import { Footer01, meta } from './footer-01'

async function render() {
  const fixture = TestBed.createComponent(Footer01)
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

describe('footer-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Footer 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('renders every column of links in a labelled nav, and the system status', async () => {
    const { el, all } = await render()
    expect(all('nav').length).toBe(columns.length)
    expect(all('nav a').length).toBe(columns.flatMap((c) => c.links).length)
    expect(el.querySelector('iv-status')!.textContent).toContain('All systems operational')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
