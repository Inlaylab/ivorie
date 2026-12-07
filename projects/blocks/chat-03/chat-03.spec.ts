import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Chat03, meta } from './chat-03'
import { artifact } from './data'

async function render() {
  const fixture = TestBed.createComponent(Chat03)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('chat-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title.length).toBeGreaterThan(3)
    expect(meta.description.length).toBeGreaterThan(10)
    expect(meta.category).toBe('ai')
  })

  it('closes the artifact panel and opens it again', async () => {
    const { el, fixture } = await render()
    expect(el.querySelector('aside')!.textContent).toContain(artifact.name)
    ;[...el.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Close')!.click()
    await fixture.whenStable()
    expect(el.querySelector('aside')).toBeNull()
    ;[...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Open'))!.click()
    await fixture.whenStable()
    expect(el.querySelector('aside')).not.toBeNull()
  })

  it('lets the panel shrink, so long code scrolls instead of squeezing the thread', async () => {
    const { el } = await render()
    expect(el.querySelector('aside')!.classList).toContain('min-w-0')
    expect(el.querySelector('aside [data-slot=code-block-copy-button]')).not.toBeNull()
  })

  it('has no axe violations', async () => {
    const { el } = await render()
    await expect(el).toHaveNoViolations()
  })
})
