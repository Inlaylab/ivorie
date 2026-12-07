import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { NotificationPrefs, NotificationSettings } from './components/notification-settings'
import { Settings03, meta } from './settings-03'

async function render() {
  const fixture = TestBed.createComponent(NotificationSettings)
  const changes: NotificationPrefs[] = []
  fixture.componentInstance.changed.subscribe((v) => changes.push(v))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (selector: string) => {
    el.querySelector<HTMLElement>(selector)!.click()
    await fixture.whenStable()
  }
  return { el, changes, click }
}

describe('settings-03', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Settings 03')
  })

  it('the page has no axe violations', async () => {
    const fixture = TestBed.createComponent(Settings03)
    await fixture.whenStable()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('reports a switch change', async () => {
    const { changes, click } = await render()
    await click('button#settings-03-replies')
    expect(changes.at(-1)!.on).toContain('replies')
  })

  it('mute all disables the other switches', async () => {
    const { el, click } = await render()
    await click('button#settings-03-mute')
    expect(el.querySelector<HTMLButtonElement>('button#settings-03-mentions')!.disabled).toBe(true)
    expect(el.querySelector<HTMLButtonElement>('button#settings-03-mute')!.disabled).toBe(false)
  })
})
