import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvRelativeTime, relativeTime } from '@inlaylab/ivorie/relative-time'

const NOW = new Date('2026-12-08T12:00:00Z')

describe('relativeTime', () => {
  it('picks the largest unit that fits, in the given locale', () => {
    const ago = (ms: number) => relativeTime(new Date(NOW.getTime() - ms), NOW, 'en')
    expect(ago(10_000)).toBe('now')
    expect(ago(3 * 60_000)).toBe('3 minutes ago')
    expect(ago(2 * 3_600_000)).toBe('2 hours ago')
    expect(ago(26 * 3_600_000)).toBe('yesterday')
    expect(ago(14 * 86_400_000)).toBe('2 weeks ago')
    expect(ago(90 * 86_400_000)).toBe('3 months ago')
    expect(ago(800 * 86_400_000)).toBe('2 years ago')
    expect(relativeTime(new Date(NOW.getTime() + 5 * 60_000), NOW, 'en')).toBe('in 5 minutes')
    expect(relativeTime(new Date(NOW.getTime() - 3 * 60_000), NOW, 'de')).toBe('vor 3 Minuten')
  })
})

@Component({
  imports: [IvRelativeTime],
  template: `<iv-relative-time [date]="date()" class="text-xs" />`,
})
class Host {
  date = signal<Date | string>(new Date(Date.now() - 5 * 60_000))
}

describe('IvRelativeTime', () => {
  it('is a focusable <time> with the machine date, the relative text, and the exact time in a tooltip', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const time = fixture.nativeElement.querySelector('time') as HTMLTimeElement
    expect(time.dataset['slot']).toBe('relative-time')
    expect(time.getAttribute('datetime')).toBe((fixture.componentInstance.date() as Date).toISOString())
    expect(time.textContent!.trim()).toBe('5 minutes ago')
    expect(time.getAttribute('tabindex')).toBe('0')
    expect(time.classList).toContain('text-xs')
    fixture.nativeElement.querySelector('iv-tooltip').dispatchEvent(new MouseEvent('mouseenter'))
    await new Promise((r) => setTimeout(r, 800))
    await fixture.whenStable()
    const tip = document.querySelector('[role="tooltip"]')!
    expect(tip.textContent).toContain(new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(fixture.componentInstance.date() as Date))
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('takes an ISO string', async () => {
    const fixture = TestBed.createComponent(Host)
    fixture.componentInstance.date.set(new Date(Date.now() - 2 * 3_600_000).toISOString())
    await fixture.whenStable()
    expect(fixture.nativeElement.querySelector('time').textContent.trim()).toBe('2 hours ago')
  })
})
