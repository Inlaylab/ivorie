import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Appearance, AppearanceSettings } from './components/appearance-settings'
import { Settings04, meta } from './settings-04'

describe('settings-04', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 04')
  })

  it('the page has no axe violations', async () => {
    const fixture = TestBed.createComponent(Settings04)
    await fixture.whenStable()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('the sample follows the choice', async () => {
    const fixture = TestBed.createComponent(AppearanceSettings)
    const changes: Appearance[] = []
    fixture.componentInstance.changed.subscribe((v) => changes.push(v))
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    el.querySelector<HTMLButtonElement>('button#settings-04-theme-1')!.click()
    await fixture.whenStable()
    expect(el.querySelector('[data-sample]')!.classList.contains('dark')).toBe(true)
    expect(changes.at(-1)!.theme).toBe('dark')
  })
})
