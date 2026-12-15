import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { integrations } from './data'
import { Integrations01, meta } from './integrations-01'

async function render() {
  const fixture = TestBed.createComponent(Integrations01)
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

describe('integrations-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Integrations 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  const connected = integrations.filter((i) => i.connected).length

  it('connects and disconnects a service', async () => {
    const { el, fixture } = await render()
    const count = () => el.querySelector('[data-testid="count"]')!.textContent
    expect(count()).toContain(`${connected} of ${integrations.length} connected`)
    const off = integrations.find((i) => !i.connected)!
    const button = el.querySelector<HTMLButtonElement>(`button[aria-label="Connect ${off.name}"]`)!
    button.click()
    await fixture.whenStable()
    expect(count()).toContain(`${connected + 1} of`)
    expect(button.getAttribute('aria-label')).toBe(`Disconnect ${off.name}`)
  })

  it('filters by category, connected and search', async () => {
    const { el, all, click, type } = await render()
    await click('Alerts')
    expect(all('article').length).toBe(integrations.filter((i) => i.category === 'Alerts').length)
    await click('All')
    await click('Connected only')
    expect(all('article').length).toBe(connected)
    await type('integrations-01-search', 'zzzz')
    expect(all('article').length).toBe(0)
    await expect(el).toHaveNoViolations()
    await click('Clear filters')
    expect(all('article').length).toBe(integrations.length)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
