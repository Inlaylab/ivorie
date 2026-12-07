import { Component, LOCALE_ID, PLATFORM_ID, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_TIME_FIELD_IMPORTS } from '@inlaylab/ivorie/time-field'

@Component({
  imports: [IV_TIME_FIELD_IMPORTS, FormsModule],
  template: `
    <iv-time-field
      aria-label="Start"
      [(ngModel)]="time"
      [hourCycle]="cycle()"
      (valueChange)="changes.push($event)"
      class="ml-1"
    />
  `,
})
class Host {
  time = signal<string | null>(null)
  cycle = signal<12 | 24 | undefined>(undefined)
  changes: (string | null)[] = []
}

@Component({
  imports: [IV_TIME_FIELD_IMPORTS, ReactiveFormsModule],
  template: `<iv-time-field aria-label="Start" [formControl]="control" />`,
})
class FormHost {
  control = new FormControl<string | null>('09:05')
}

@Component({
  imports: [IV_TIME_FIELD_IMPORTS, FormField],
  template: `<iv-time-field aria-label="Start" [formField]="f.at" />`,
})
class SignalHost {
  model = signal({ at: null as string | null })
  off = signal(false)
  f = form(this.model, (p) => disabled(p.at, { when: () => this.off() }))
}

async function render<T>(host: new () => T, locale = 'en-US') {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] })
  const fixture = TestBed.createComponent(host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const seg = (type: string) => el.querySelector(`[data-segment="${type}"]`) as HTMLElement
  const key = async (target: HTMLElement, k: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    await fixture.whenStable()
  }
  const text = () => el.querySelector('[data-slot="time-field"]')!.textContent!.replace(/\s+/g, ' ').trim()
  return { fixture, el, host: fixture.componentInstance, seg, key, text }
}

describe('IvTimeField', () => {
  it('is a labelled group of spinbuttons, merges class', async () => {
    const { el, seg } = await render(Host)
    const group = el.querySelector('[data-slot="time-field"]')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.className).toContain('ml-1')
    for (const [type, label, min, max] of [['hour', 'Hour', '1', '12'], ['minute', 'Minute', '0', '59'], ['dayPeriod', 'AM/PM', '0', '1']]) {
      const s = seg(type)
      expect(s.getAttribute('role')).toBe('spinbutton')
      expect(s.getAttribute('aria-label')).toBe(label)
      expect(s.getAttribute('aria-valuemin')).toBe(min)
      expect(s.getAttribute('aria-valuemax')).toBe(max)
      expect(s.getAttribute('tabindex')).toBe('0')
      expect(s.getAttribute('aria-valuetext')).toBe('Empty')
      expect(s.hasAttribute('data-placeholder')).toBe(true)
    }
  })

  it('en-US is 12 h with AM/PM; de is 24 h; hourCycle overrides', async () => {
    const us = await render(Host)
    us.host.time.set('14:05')
    await us.fixture.whenStable()
    expect(us.text()).toBe('2:05 PM')
    us.host.cycle.set(24)
    await us.fixture.whenStable()
    expect(us.text()).toBe('14:05')
    expect(us.seg('dayPeriod')).toBeNull()
    TestBed.resetTestingModule()
    const de = await render(Host, 'de-DE')
    de.host.time.set('07:30')
    await de.fixture.whenStable()
    expect(de.text()).toBe('07:30')
    expect(de.seg('hour').getAttribute('aria-valuemax')).toBe('23')
  })

  it('arrow keys step and wrap; Home and End go to the ends', async () => {
    const { fixture, host, seg, key } = await render(Host)
    host.time.set('11:59')
    await fixture.whenStable()
    await key(seg('minute'), 'ArrowUp')
    expect(host.time()).toBe('11:00')
    await key(seg('minute'), 'ArrowDown')
    expect(host.time()).toBe('11:59')
    // 12 h: the hour cycles within its half of the day, like React Aria. 11 AM up is 12 AM.
    await key(seg('hour'), 'ArrowUp')
    expect(host.time()).toBe('00:59')
    await key(seg('hour'), 'ArrowUp')
    expect(host.time()).toBe('01:59')
    await key(seg('dayPeriod'), 'ArrowUp')
    expect(host.time()).toBe('13:59')
    await key(seg('minute'), 'Home')
    expect(host.time()).toBe('13:00')
    await key(seg('minute'), 'End')
    expect(host.time()).toBe('13:59')
    await key(seg('minute'), 'PageUp')
    expect(host.time()).toBe('13:14')
  })

  it('typing digits fills segments and moves on; value once complete', async () => {
    const { host, seg, key, el } = await render(Host)
    seg('hour').focus()
    await key(seg('hour'), '9')
    expect(document.activeElement).toBe(seg('minute'))
    expect(host.time()).toBeNull()
    await key(seg('minute'), '0')
    await key(seg('minute'), '5')
    expect(document.activeElement).toBe(seg('dayPeriod'))
    await key(seg('dayPeriod'), 'p')
    expect(host.time()).toBe('21:05')
    expect(host.changes).toEqual(['21:05'])
    seg('hour').focus()
    await key(seg('hour'), '1')
    expect(document.activeElement).toBe(seg('hour'))
    await key(seg('hour'), '1')
    expect(host.time()).toBe('23:05')
    expect(document.activeElement).toBe(seg('minute'))
    await key(seg('minute'), 'Backspace')
    expect(host.time()).toBeNull()
    expect(seg('minute').hasAttribute('data-placeholder')).toBe(true)
    expect(el.textContent).toContain('––')
  })

  it('24 h: "2" waits for a second digit, "3" moves on', async () => {
    const { host, seg, key } = await render(Host, 'de-DE')
    seg('hour').focus()
    await key(seg('hour'), '2')
    expect(document.activeElement).toBe(seg('hour'))
    await key(seg('hour'), '3')
    expect(document.activeElement).toBe(seg('minute'))
    await key(seg('minute'), '7')
    expect(document.activeElement).toBe(seg('minute'))
    expect(host.time()).toBe('23:07')
  })

  it('ArrowLeft and ArrowRight move between segments', async () => {
    const { seg, key } = await render(Host)
    seg('hour').focus()
    await key(seg('hour'), 'ArrowRight')
    expect(document.activeElement).toBe(seg('minute'))
    await key(seg('minute'), 'ArrowLeft')
    expect(document.activeElement).toBe(seg('hour'))
  })

  it('reactive forms: value, touched, disabled', async () => {
    const { fixture, host, seg, key, text, el } = await render(FormHost)
    expect(text()).toBe('9:05 AM')
    await key(seg('hour'), 'ArrowUp')
    expect(host.control.value).toBe('10:05')
    seg('hour').dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    expect(host.control.touched).toBe(true)
    host.control.disable()
    await fixture.whenStable()
    expect(seg('hour').getAttribute('tabindex')).toBe('-1')
    expect(el.querySelector('[data-slot="time-field"]')!.getAttribute('aria-disabled')).toBe('true')
    await key(seg('hour'), 'ArrowUp')
    expect(host.control.value).toBe('10:05')
  })

  it('signal forms: both ways and disabled', async () => {
    const { fixture, host, seg, key, text } = await render(SignalHost)
    host.model.set({ at: '18:45' })
    await fixture.whenStable()
    expect(text()).toBe('6:45 PM')
    await key(seg('minute'), 'ArrowUp')
    expect(host.model().at).toBe('18:46')
    host.off.set(true)
    await fixture.whenStable()
    expect(seg('minute').getAttribute('tabindex')).toBe('-1')
  })

  it('renders on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] })
    const { seg } = await render(Host)
    expect(seg('hour')).not.toBeNull()
  })

  it('has no axe violations', async () => {
    const { el, host, fixture } = await render(Host)
    await expect(el).toHaveNoViolations()
    host.time.set('08:00')
    await fixture.whenStable()
    await expect(el).toHaveNoViolations()
  })
})
