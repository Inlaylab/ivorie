import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { SetupValue, SetupWizard } from './components/setup-wizard'
import { meta } from './onboarding-01'

async function render() {
  const fixture = TestBed.createComponent(SetupWizard)
  const values: SetupValue[] = []
  fixture.componentInstance.finished.subscribe((v) => values.push(v))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const next = async () => {
    el.querySelector<HTMLButtonElement>('[data-next]')!.click()
    await fixture.whenStable()
  }
  const type = async (id: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(`#${id}`)!
    input.value = value
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }
  return { el, values, next, type }
}

describe('onboarding-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Onboarding 01')
  })

  it('names only the open step on a phone, so the steps fit', async () => {
    const { el, next, type } = await render()
    const hidden = () => [...el.querySelectorAll('[data-slot="stepper-title"]')].map((t) => t.classList.contains('max-sm:sr-only'))
    expect(hidden()).toEqual([false, true, true])
    await type('onboarding-01-name', 'Ada')
    await next()
    expect(hidden()).toEqual([true, false, true])
  })

  it('does not move on while the step is invalid', async () => {
    const { el, next } = await render()
    await next()
    expect(el.querySelector('[data-slot="field-error"]:not(:empty)')!.textContent).toContain('Enter your name')
    await expect(el).toHaveNoViolations()
  })

  it('walks the steps and finishes with the values', async () => {
    const { el, values, next, type } = await render()
    await type('onboarding-01-name', 'Ada')
    await next()
    await type('onboarding-01-workspace', 'Analytical')
    await next()
    await expect(el).toHaveNoViolations()
    await next()
    expect(values).toEqual([{ name: 'Ada', workspace: 'Analytical', invites: [] }])
    expect(el.textContent).toContain('Your workspace is ready')
  })
})
