import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { request } from './data'
import { ServerError01, meta } from './server-error-01'

async function render() {
  const fixture = TestBed.createComponent(ServerError01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  return { fixture, el }
}

describe('server-error-01', () => {
  afterEach(() => vi.useRealTimers())

  it('has meta for the registry', () => {
    expect(meta.title).toBe('Server Error 01')
    expect(meta.category).toBe('errors')
  })

  it('shows the request id with a copy button and a status link', async () => {
    const { el } = await render()
    expect(el.textContent).toContain(request.id)
    expect(el.querySelector('button[ivCopyButton]')!.getAttribute('aria-label')).toBe('Copy request id')
    expect(el.querySelector('a')!.getAttribute('href')).toBe(request.statusUrl)
  })

  it('retry runs once at a time and reports the result', async () => {
    const { el, fixture } = await render()
    vi.useFakeTimers()
    const button = el.querySelector<HTMLButtonElement>('[data-retry]')!
    const status = () => el.querySelector('p[role="status"]')!.textContent!.trim()
    button.click()
    button.click()
    fixture.detectChanges()
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(status()).toBe('Retrying')
    await vi.advanceTimersByTimeAsync(1000)
    fixture.detectChanges()
    expect(button.getAttribute('aria-disabled')).toBe('false')
    expect(status()).toBe('Still failing after 1 retry.')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
