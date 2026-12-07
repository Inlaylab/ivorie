import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { IV_RATING_IMPORTS } from '@inlaylab/ivorie/rating'

@Component({
  imports: [IV_RATING_IMPORTS, ReactiveFormsModule],
  template: `
    <iv-rating aria-label="Rating" [allowHalf]="half()" [readonly]="readonly()" [icon]="icon()" [formControl]="stars" />
  `,
})
class Host {
  stars = new FormControl<number | null>(3)
  half = signal(false)
  readonly = signal(false)
  icon = signal<'star' | 'circle-check'>('star')
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const rating = el.querySelector('[data-slot="rating"]') as HTMLElement
  const items = () => [...el.querySelectorAll('[data-slot="rating-item"]')] as HTMLElement[]
  const states = () => items().map((i) => i.dataset['state'])
  const key = async (k: string) => {
    rating.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    await fixture.whenStable()
  }
  // jsdom has no layout: give each item a 20px box side by side.
  items().forEach((item, i) => {
    item.getBoundingClientRect = () => ({ left: i * 20, right: i * 20 + 20, width: 20, top: 0, bottom: 20, height: 20 }) as DOMRect
  })
  const pointer = async (type: string, index: number, x: number) => {
    const item = items()[index]
    item.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: index * 20 + x }))
    await fixture.whenStable()
  }
  return { fixture, host: fixture.componentInstance, el, rating, items, states, key, pointer }
}

describe('IvRating', () => {
  it('is one slider tab stop with value and range', async () => {
    const { rating, items, states } = await setup()
    expect(rating.getAttribute('role')).toBe('slider')
    expect(rating.tabIndex).toBe(0)
    expect(rating.getAttribute('aria-label')).toBe('Rating')
    expect(rating.getAttribute('aria-valuenow')).toBe('3')
    expect(rating.getAttribute('aria-valuemin')).toBe('0')
    expect(rating.getAttribute('aria-valuemax')).toBe('5')
    expect(items().length).toBe(5)
    expect(states()).toEqual(['full', 'full', 'full', 'empty', 'empty'])
  })

  it('arrows step by one, Home clears, End fills', async () => {
    const { host, key } = await setup()
    await key('ArrowRight')
    expect(host.stars.value).toBe(4)
    await key('ArrowUp')
    await key('ArrowUp')
    expect(host.stars.value).toBe(5)
    await key('ArrowLeft')
    await key('ArrowDown')
    expect(host.stars.value).toBe(3)
    await key('Home')
    expect(host.stars.value).toBe(0)
    await key('End')
    expect(host.stars.value).toBe(5)
  })

  it('half steps: keys move by 0.5 and the left half of an item picks a half', async () => {
    const { fixture, host, key, pointer, states } = await setup()
    host.half.set(true)
    await fixture.whenStable()
    await key('ArrowRight')
    expect(host.stars.value).toBe(3.5)
    expect(states()).toEqual(['full', 'full', 'full', 'half', 'empty'])
    await pointer('click', 1, 5)
    expect(host.stars.value).toBe(1.5)
    await pointer('click', 1, 15)
    expect(host.stars.value).toBe(2)
  })

  it('hover previews without changing the value; leaving restores it', async () => {
    const { fixture, host, rating, pointer, states } = await setup()
    await pointer('pointermove', 4, 10)
    expect(states()).toEqual(['full', 'full', 'full', 'full', 'full'])
    expect(host.stars.value).toBe(3)
    rating.dispatchEvent(new MouseEvent('pointerleave'))
    await fixture.whenStable()
    expect(states()).toEqual(['full', 'full', 'full', 'empty', 'empty'])
    await pointer('click', 0, 10)
    expect(host.stars.value).toBe(1)
  })

  it('read-only ignores keys, clicks and hover', async () => {
    const { fixture, host, rating, key, pointer, states } = await setup()
    host.readonly.set(true)
    await fixture.whenStable()
    expect(rating.getAttribute('aria-readonly')).toBe('true')
    await key('ArrowRight')
    await pointer('pointermove', 4, 10)
    await pointer('click', 4, 10)
    expect(host.stars.value).toBe(3)
    expect(states()).toEqual(['full', 'full', 'full', 'empty', 'empty'])
  })

  it('draws any icon', async () => {
    const { fixture, host, el } = await setup()
    host.icon.set('circle-check')
    await fixture.whenStable()
    expect(el.querySelectorAll('svg circle').length).toBe(10)
  })

  it('writes from the form and disables', async () => {
    const { fixture, host, rating, states } = await setup()
    host.stars.setValue(1)
    host.stars.disable()
    await fixture.whenStable()
    expect(states()).toEqual(['full', 'empty', 'empty', 'empty', 'empty'])
    expect(rating.getAttribute('aria-disabled')).toBe('true')
    expect(rating.hasAttribute('tabindex')).toBe(false)
  })

  it('has no axe violations', async () => {
    const { fixture } = await setup()
    await expect(fixture.nativeElement).toHaveNoViolations()
  })
})

@Component({
  imports: [IV_RATING_IMPORTS, FormsModule],
  template: `<iv-rating aria-label="Rating" [(ngModel)]="stars" />`,
})
class NgModelHost {
  stars = 2
}

@Component({
  imports: [IV_RATING_IMPORTS, FormField],
  template: `<iv-rating aria-label="Rating" [formField]="f.stars" />`,
})
class SignalFormsHost {
  model = signal({ stars: 1 })
  f = form(this.model)
}

describe('IvRating forms', () => {
  it('works with ngModel', async () => {
    const fixture = TestBed.createComponent(NgModelHost)
    await fixture.whenStable()
    const rating = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement
    expect(rating.getAttribute('aria-valuenow')).toBe('2')
    rating.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.stars).toBe(3)
  })

  it('works with signal forms', async () => {
    const fixture = TestBed.createComponent(SignalFormsHost)
    await fixture.whenStable()
    const rating = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement
    expect(rating.getAttribute('aria-valuenow')).toBe('1')
    rating.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.model().stars).toBe(2)
    fixture.componentInstance.model.set({ stars: 4 })
    await fixture.whenStable()
    expect(rating.getAttribute('aria-valuenow')).toBe('4')
  })
})
