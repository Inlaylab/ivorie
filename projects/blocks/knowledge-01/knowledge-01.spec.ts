import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { files } from './data'
import { Knowledge01, meta } from './knowledge-01'

async function render() {
  const fixture = TestBed.createComponent(Knowledge01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const settle = () => fixture.whenStable()
  const rows = () => [...el.querySelectorAll<HTMLElement>('[data-testid="file"]')]
  const row = (name: string) => rows().find((r) => r.textContent!.includes(name))!
  const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await settle()
  }
  const upload = async (...list: File[]) => {
    const input = el.querySelector<HTMLInputElement>('input[type="file"]')!
    Object.defineProperty(input, 'files', { value: list, configurable: true })
    input.dispatchEvent(new Event('change'))
    await settle()
  }
  const search = async (value: string) => {
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!
    input.value = value
    input.dispatchEvent(new Event('input'))
    await settle()
  }
  const dialog = () => document.querySelector('[role="alertdialog"]')
  const answer = async (name: string) => {
    ;[...dialog()!.querySelectorAll('button')].find((b) => b.textContent!.trim() === name)!.click()
    await settle()
  }
  return { el, rows, row, wait, upload, search, dialog, answer, settle }
}

describe('knowledge-01', () => {
  // Only the intervals: Angular's own scheduler needs real timeouts.
  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }))
  afterEach(() => vi.useRealTimers())

  it('has meta for the registry', () => {
    expect(meta.title).toBe('Knowledge 01')
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('shows the indexing status of each file and finishes indexing', async () => {
    const { rows, row, wait } = await render()
    expect(rows().length).toBe(files.length)
    expect(row('api-reference.md').textContent).toContain('Indexing')
    await wait(10_000)
    expect(row('api-reference.md').textContent).toContain('Ready')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('an upload is indexed, and a failed file can be retried', async () => {
    const { rows, row, wait, upload, settle } = await render()
    await upload(new File(['# Runbook'], 'runbook.md', { type: 'text/markdown' }))
    expect(rows().length).toBe(files.length + 1)
    expect(row('runbook.md').textContent).toContain('Indexing')
    row('scanned-contract.pdf').querySelector<HTMLButtonElement>('button[aria-label^="Retry"]')!.click()
    await settle()
    expect(row('scanned-contract.pdf').textContent).toContain('Indexing')
    await wait(10_000)
    expect(row('runbook.md').textContent).toContain('Ready')
  })

  it('refuses a file type it cannot read', async () => {
    const { el, rows, upload } = await render()
    await upload(new File(['x'], 'photo.png', { type: 'image/png' }))
    expect(rows().length).toBe(files.length)
    expect(el.querySelector('[data-slot="file-upload-list"]')!.textContent).toContain('photo.png')
  })

  it('search filters by name and says when nothing matches', async () => {
    const { el, rows, search } = await render()
    await search('api')
    expect(rows().length).toBe(1)
    await search('zzz')
    expect(rows().length).toBe(0)
    expect(el.textContent).toContain('No files match')
  })

  it('delete asks first', async () => {
    const { rows, row, dialog, answer, settle } = await render()
    const remove = () => row('api-reference.md').querySelector<HTMLButtonElement>('button[aria-label^="Delete"]')!
    remove().click()
    await settle()
    expect(dialog()!.textContent).toContain('api-reference.md')
    await answer('Cancel')
    expect(rows().length).toBe(files.length)
    remove().click()
    await settle()
    await answer('Delete file')
    expect(rows().length).toBe(files.length - 1)
    expect(dialog()).toBeNull()
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})
