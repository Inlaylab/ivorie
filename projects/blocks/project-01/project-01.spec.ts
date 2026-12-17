import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { events } from './data'
import { Project01, meta } from './project-01'

async function render() {
  const fixture = TestBed.createComponent(Project01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (target: string | HTMLElement) => {
    ;(typeof target === 'string' ? el.querySelector<HTMLElement>(target)! : target).click()
    await fixture.whenStable()
  }
  const tab = (name: string) =>
    [...el.querySelectorAll<HTMLElement>('[role="tab"]')].find((t) => t.textContent!.trim() === name)!
  const items = () => el.querySelectorAll('[data-slot="timeline-item"]')
  return { fixture, el, click, tab, items }
}

describe('project-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Project 01')
    expect(meta.category).toBe('detail')
  })

  it('shows the details as a description list and the history as a timeline', async () => {
    const { el, items } = await render()
    expect(el.querySelector('h1')!.textContent!.trim()).toBe('checkout-api')
    expect(el.querySelectorAll('[data-slot="description-item"]').length).toBeGreaterThan(3)
    expect(items().length).toBe(events.length)
  })

  it('redeploy adds one queued deploy to the top of the timeline', async () => {
    const { el, click, items } = await render()
    await click('[data-redeploy]')
    await click('[data-redeploy]')
    expect(items().length).toBe(events.length + 1)
    expect(items()[0].textContent).toContain('Deploy #483 queued')
    expect(el.querySelector('iv-status')!.textContent).toContain('Deploying')
  })

  it('saving the branch updates the details; an empty branch does not save', async () => {
    const { el, click, tab, fixture } = await render()
    await click(tab('Settings'))
    const input = el.querySelector<HTMLInputElement>('#project-01-branch')!
    const save = async (value: string) => {
      input.value = value
      input.dispatchEvent(new Event('input'))
      el.querySelector('form')!.dispatchEvent(new Event('submit'))
      await fixture.whenStable()
    }
    const branch = () => el.querySelector('[data-testid="branch"]')!.textContent!.trim()
    await save('  ')
    expect(branch()).toBe('main')
    await save('release')
    expect(branch()).toBe('release')
    expect(el.querySelector('form [role="status"]')!.textContent).toContain('Saved')
  })

  it('has no axe violations', async () => {
    const { el, click, tab } = await render()
    await expect(el).toHaveNoViolations()
    await click(tab('Settings'))
    await expect(el).toHaveNoViolations()
  })
})
