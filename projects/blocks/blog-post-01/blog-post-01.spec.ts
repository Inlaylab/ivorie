import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { post } from './data'
import { BlogPost01, meta } from './blog-post-01'

async function render() {
  const fixture = TestBed.createComponent(BlogPost01)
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

describe('blog-post-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Blog post 01')
    expect(meta.description.length).toBeGreaterThan(10)
  })

  it('renders every section as prose, with a contents link for each', async () => {
    const { el, all } = await render()
    expect(el.querySelector('h1')!.textContent).toContain(post.title)
    expect(el.querySelector('[data-slot="prose"]')).not.toBeNull()
    const links = all('a[data-slot="scroll-spy-link"]')
    expect(links.length).toBe(post.sections.length)
    for (const link of links) expect(el.querySelector(link.getAttribute('href')!)).not.toBeNull()
  })

  it('a contents link moves focus to its section without leaving the route', async () => {
    const { el, all } = await render()
    document.body.append(el)
    const link = all('a[data-slot="scroll-spy-link"]')[1]
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect('#' + document.activeElement!.id).toBe(link.getAttribute('href'))
    el.remove()
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
