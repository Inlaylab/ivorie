import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Calendar01, meta } from './calendar-01'
import { events } from './data'

async function render() {
  const fixture = TestBed.createComponent(Calendar01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (node: Element | null | undefined) => {
    ;(node as HTMLElement).click()
    await fixture.whenStable()
  }
  const type = async (id: string, value: string) => {
    const input = document.querySelector<HTMLInputElement>('#calendar-01-' + id)!
    input.value = value
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const chip = (id: string) => el.querySelector(`table [data-event="${id}"]`)
  // The last dialog: a closed one stays in the DOM while its exit animation runs.
  const dialog = () => [...document.querySelectorAll('[role="dialog"]')].at(-1)!
  return { fixture, el, click, type, chip, dialog }
}

describe('calendar-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Calendar 01')
    expect(meta.category).toBe('calendar')
  })

  it('opens on the month of the data', async () => {
    const { el, chip } = await render()
    expect(el.querySelector('[data-slot="event-calendar-title"]')!.textContent!.trim()).toBe('November 2026')
    expect(chip(events[0].id)).toBeTruthy()
  })

  it('an event opens its dialog, and saving renames it', async () => {
    const { click, type, chip, dialog } = await render()
    await click(chip(events[0].id))
    expect(document.querySelector<HTMLInputElement>('#calendar-01-title')!.value).toBe(events[0].title)
    await type('title', 'Renamed review')
    await click(dialog().querySelector('button[type="submit"]'))
    expect(chip(events[0].id)!.textContent).toContain('Renamed review')
  })

  it('adds an event, and refuses an end before the start', async () => {
    const { el, click, type, dialog } = await render()
    await click(el.querySelector('[data-new]'))
    await type('title', 'Load test')
    await type('date', '2026-11-27')
    await type('start', '15:00')
    await type('end', '14:00')
    await click(dialog().querySelector('button[type="submit"]'))
    expect(dialog().querySelector('[role="alert"]')!.textContent).toContain('after the start')
    await type('end', '16:00')
    await click(dialog().querySelector('button[type="submit"]'))
    expect(el.querySelector('table')!.textContent).toContain('Load test')
  })

  it('delete asks once more before it removes', async () => {
    const { click, chip, dialog } = await render()
    await click(chip(events[0].id))
    await click(dialog().querySelector('[data-delete]'))
    expect(chip(events[0].id)).toBeTruthy()
    await click(dialog().querySelector('[data-delete]'))
    expect(chip(events[0].id)).toBeNull()
  })

  it('has no axe violations', async () => {
    const { el, click, chip, dialog } = await render()
    await expect(el).toHaveNoViolations()
    await click(chip(events[0].id))
    await expect(dialog()).toHaveNoViolations()
  })
})
