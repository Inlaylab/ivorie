import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { pages } from './data'
import { NotFound01, meta } from './not-found-01'

async function render() {
  const fixture = TestBed.createComponent(NotFound01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const results = () => [...el.querySelectorAll<HTMLAnchorElement>('[data-result]')]
  const type = async (text: string) => {
    const input = el.querySelector('input')!
    input.value = text
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  return { el, results, type }
}

describe('not-found-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Not Found 01')
    expect(meta.category).toBe('errors')
  })

  it('names the problem and links back', async () => {
    const { el } = await render()
    expect(el.querySelector('h1')!.textContent).toContain('Page not found')
    expect(el.querySelector('a[ivButton]')!.getAttribute('href')).toBe('/')
  })

  it('the search filters the pages', async () => {
    const { el, results, type } = await render()
    expect(results().length).toBe(pages.length)
    await type('usage')
    expect(results().map((a) => a.getAttribute('href'))).toEqual(['/usage'])
    await type('zzz')
    expect(results().length).toBe(0)
    expect(el.querySelector('[role="status"]')!.textContent).toContain('No page matches')
  })

  it('submitting the search opens the first match', async () => {
    const { el, results, type } = await render()
    await type('usage')
    let opened = ''
    results()[0].addEventListener('click', (e) => {
      e.preventDefault()
      opened = results()[0].getAttribute('href')!
    })
    el.querySelector('form')!.dispatchEvent(new Event('submit'))
    expect(opened).toBe('/usage')
  })

  it('has no axe violations', async () => {
    await expect((await render()).el).toHaveNoViolations()
  })
})
