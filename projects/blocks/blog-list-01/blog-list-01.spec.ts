import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { PAGE, posts } from './data'
import { BlogList01, meta } from './blog-list-01'

async function render() {
  const fixture = TestBed.createComponent(BlogList01)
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

describe('blog-list-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Blog list 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('shows the first page of posts and loads more', async () => {
    const { all, click } = await render()
    expect(all('article').length).toBe(PAGE)
    await click('Show more posts')
    expect(all('article').length).toBe(posts.length)
  })

  it('filters by category and by search, and can clear an empty result', async () => {
    const { el, all, click, type } = await render()
    await click('Guides')
    expect(all('article').length).toBe(posts.filter((p) => p.category === 'Guides').length)
    await type('blog-list-01-search', 'zzzz')
    expect(all('article').length).toBe(0)
    await expect(el).toHaveNoViolations()
    await click('Clear filters')
    expect(all('article').length).toBe(PAGE)
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
