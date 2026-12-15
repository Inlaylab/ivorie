import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { Profile, ProfileSettings } from './components/profile-settings'
import { Settings01, meta } from './settings-01'

async function render() {
  const fixture = TestBed.createComponent(ProfileSettings)
  const saved: Profile[] = []
  fixture.componentInstance.saved.subscribe((v) => saved.push(v))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const type = async (id: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(`#${id}`)!
    input.value = value
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  const save = async () => {
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click()
    await fixture.whenStable()
  }
  return { el, saved, type, save }
}

describe('settings-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 01')
  })

  it('the page has no axe violations', async () => {
    const fixture = TestBed.createComponent(Settings01)
    await fixture.whenStable()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('does not save a bad email', async () => {
    const { el, saved, type, save } = await render()
    await type('settings-01-email', 'nope')
    await save()
    expect(saved).toEqual([])
    expect(el.textContent).toContain('Enter a valid email.')
  })

  it('counts the bio and saves', async () => {
    const { el, saved, type, save } = await render()
    await type('settings-01-bio', 'Hello')
    expect(el.textContent).toContain('5 of 160 characters')
    await save()
    expect(saved[0].bio).toBe('Hello')
    expect(el.querySelector('[aria-live]:not(:empty)')).not.toBeNull()
  })
})
