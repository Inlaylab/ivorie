import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { TwoFactorForm, TwoFactorValue } from './components/two-factor-form'
import { meta } from './two-factor-01'

async function render() {
  const fixture = TestBed.createComponent(TwoFactorForm)
  const values: TwoFactorValue[] = []
  fixture.componentInstance.submitted.subscribe((v) => values.push(v))
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (selector: string) => {
    el.querySelector<HTMLButtonElement>(selector)!.click()
    await fixture.whenStable()
  }
  const type = (value: string) => {
    const input = el.querySelector<HTMLInputElement>('input')!
    input.value = value
    input.dispatchEvent(new Event('input'))
  }
  return { el, values, click, type }
}

describe('two-factor-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Two-factor 01')
  })

  it('asks for a whole code, then emits method and code', async () => {
    const { el, values, click, type } = await render()
    await click('button[type="submit"]')
    expect(el.querySelector('[data-slot="field-error"]')!.textContent).toContain('whole code')
    await expect(el).toHaveNoViolations()
    type('123456')
    await click('button[type="submit"]')
    expect(values).toEqual([{ method: 'app', code: '123456' }])
  })

  it('a backup code is a plain text field', async () => {
    const { el, values, click, type } = await render()
    await click('#two-factor-01-backup')
    type('abcd-efgh')
    await click('button[type="submit"]')
    expect(values).toEqual([{ method: 'backup', code: 'abcd-efgh' }])
    await expect(el).toHaveNoViolations()
  })
})
