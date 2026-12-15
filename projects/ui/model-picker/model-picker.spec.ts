import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { describe, expect, it } from 'vitest'
import { IvModel, IvModelPicker } from '@inlaylab/ivorie/model-picker'

@Component({
  imports: [IvModelPicker, ReactiveFormsModule],
  template: `<iv-model-picker [models]="models" [formControl]="control" />`,
})
class Host {
  models: IvModel[] = [{ id: 'fast', name: 'Fast' }, { id: 'deep', name: 'Deep' }]
  control = new FormControl('fast')
}

describe('IvModelPicker', () => {
  it('shows the chosen model, and a pick writes the form', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const input = el.querySelector('input')!
    expect(input.value).toBe('Fast')
    expect(input.getAttribute('aria-label')).toBe('Model')
    await expect(el).toHaveNoViolations()

    input.dispatchEvent(new FocusEvent('focus'))
    await fixture.whenStable()
    document.querySelector<HTMLElement>('[data-slot="combobox-item"][data-value="deep"]')!.click()
    await fixture.whenStable()
    expect(fixture.componentInstance.control.value).toBe('deep')
  })

  it('follows the form disabled state', async () => {
    const fixture = TestBed.createComponent(Host)
    fixture.componentInstance.control.disable()
    await fixture.whenStable()
    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true)
  })
})
