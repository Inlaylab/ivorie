import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Compare01, meta } from './compare-01'
import { models } from './data'

async function render() {
  const fixture = TestBed.createComponent(Compare01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const columns = () => [...el.querySelectorAll<HTMLElement>('[data-testid="column"]')]
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.trim() === name)
  const press = async (root: ParentNode, name: string) => {
    button(root, name)!.click()
    await fixture.whenStable()
  }
  const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await fixture.whenStable()
  }
  const reply = (i: number) => columns()[i].querySelector('[data-slot="response"]')?.textContent?.trim() ?? ''
  return { fixture, el, columns, button, press, wait, reply }
}

describe('compare-01', () => {
  // Only the intervals: Angular's own scheduler needs real timeouts.
  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }))
  afterEach(() => vi.useRealTimers())

  it('has meta for the registry', () => {
    expect(meta.title).toBe('Compare 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('streams a reply per model and counts tokens, time and cost', async () => {
    const { el, columns, press, wait, reply } = await render()
    expect(columns().length).toBe(2)
    await press(el, 'Run')
    await wait(1500)
    const early = reply(0).length
    expect(early).toBeGreaterThan(0)
    await wait(60_000)
    expect(reply(0).length).toBeGreaterThan(early)
    for (const column of columns()) {
      expect(column.textContent).toContain('Done')
      expect(column.querySelector('[data-testid="tokens"]')!.textContent).toMatch(/[1-9]/)
      expect(column.querySelector('[data-testid="time"]')!.textContent).toMatch(/\d\.\d s/)
      expect(column.querySelector('[data-testid="cost"]')!.textContent).toMatch(/\$0\.\d+/)
    }
    expect(vi.getTimerCount()).toBe(0)
  })

  it('stop keeps the partial reply and retry starts that column again', async () => {
    const { el, columns, press, wait, reply } = await render()
    await press(el, 'Run')
    await wait(1500)
    await press(columns()[0], 'Stop')
    const partial = reply(0)
    await wait(60_000)
    expect(reply(0)).toBe(partial)
    expect(columns()[0].textContent).toContain('Stopped')
    expect(columns()[1].textContent).toContain('Done')
    await press(columns()[0], 'Retry')
    await wait(60_000)
    expect(columns()[0].textContent).toContain('Done')
    expect(reply(0).length).toBeGreaterThan(partial.length)
  })

  it('a switch adds the third model, and an empty prompt cannot run', async () => {
    const { fixture, el, columns, button } = await render()
    el.querySelector<HTMLButtonElement>('[role="switch"]')!.click()
    await fixture.whenStable()
    expect(columns().length).toBe(models.length)
    const field = el.querySelector('textarea')!
    field.value = '  '
    field.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    expect(button(el, 'Run')!.disabled).toBe(true)
  })

  it('has no axe violations, before and after a run', async () => {
    const { el, press, wait } = await render()
    await expect(el).toHaveNoViolations()
    await press(el, 'Run')
    await wait(60_000)
    await expect(el).toHaveNoViolations()
  })
})
