import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { beforeEach, describe, expect, it } from 'vitest'
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher'

@Component({ imports: [IvThemeSwitcher], template: `<iv-theme-switcher [themes]="['slate', 'mono']" theme="slate" />` })
class Host {}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  return { fixture, el: fixture.nativeElement as HTMLElement }
}

describe('IvThemeSwitcher', () => {
  const root = document.documentElement
  beforeEach(() => {
    localStorage.clear()
    root.className = ''
  })

  it('puts the mode and theme on the root and saves them', async () => {
    const { el, fixture } = await render()
    expect(root.classList).toContain('theme-slate')
    el.querySelectorAll('button')[1].click()
    const select = el.querySelector('select')!
    select.value = 'mono'
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
    expect(root.classList).toContain('dark')
    expect(root.classList).toContain('theme-mono')
    expect(root.classList).not.toContain('theme-slate')
    expect(JSON.parse(localStorage.getItem('iv-theme')!)).toEqual({ mode: 'dark', theme: 'mono' })
    await expect(el).toHaveNoViolations()
  })

  it('keeps one mode pressed and reads the saved choice', async () => {
    localStorage.setItem('iv-theme', JSON.stringify({ mode: 'dark', theme: 'mono' }))
    const { el, fixture } = await render()
    expect(root.classList).toContain('dark')
    expect(el.querySelector('select')!.value).toBe('mono')
    const dark = el.querySelectorAll('button')[1]
    dark.click()
    await fixture.whenStable()
    expect(dark.getAttribute('aria-checked')).toBe('true')
  })
})
