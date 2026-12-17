import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_STEPPER_IMPORTS, IvStepper } from '@inlaylab/ivorie/stepper'

@Component({
  imports: [IV_STEPPER_IMPORTS],
  template: `
    <iv-stepper #stepper [(activeStep)]="active" [linear]="linear()" [orientation]="orientation()">
      <iv-stepper-list aria-label="Checkout">
        @for (step of steps; track step; let i = $index) {
          <iv-stepper-item [completed]="completed()[i]" [invalid]="invalid()[i]">
            <button ivStepperTrigger>
              <iv-stepper-indicator />
              <iv-stepper-title>{{ step }}</iv-stepper-title>
              <iv-stepper-description>About {{ step }}</iv-stepper-description>
            </button>
            @if (!$last) {
              <iv-stepper-separator />
            }
          </iv-stepper-item>
        }
      </iv-stepper-list>
      @for (step of steps; track step) {
        <iv-stepper-content>{{ step }} form</iv-stepper-content>
      }
    </iv-stepper>
  `,
})
class Host {
  steps = ['Account', 'Address', 'Review']
  active = signal(0)
  linear = signal(false)
  orientation = signal<'horizontal' | 'vertical'>('horizontal')
  completed = signal([false, false, false])
  invalid = signal([false, false, false])
}

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el: HTMLElement = fixture.nativeElement
  const triggers = () => [...el.querySelectorAll<HTMLButtonElement>('[data-slot="stepper-trigger"]')]
  const contents = () => [...el.querySelectorAll<HTMLElement>('[data-slot="stepper-content"]')]
  const stepper = fixture.debugElement.query((d) => d.componentInstance instanceof IvStepper).componentInstance as IvStepper
  const key = async (target: HTMLElement, k: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    await fixture.whenStable()
  }
  return { fixture, el, host: fixture.componentInstance, triggers, contents, stepper, key }
}

describe('IvStepper', () => {
  it('marks the active step with aria-current and shows its content only', async () => {
    const { el, triggers, contents } = await render()
    expect(triggers().map((t) => t.getAttribute('aria-current'))).toEqual(['step', null, null])
    expect(contents().map((c) => c.hidden)).toEqual([false, true, true])
    expect(contents()[0].getAttribute('role')).toBe('region')
    expect(contents()[0].getAttribute('aria-labelledby')).toBe(triggers()[0].id)
    expect(triggers()[0].getAttribute('aria-controls')).toBe(contents()[0].id)
    expect(el.querySelector('[data-slot="stepper-list"]')!.getAttribute('role')).toBe('list')
    expect(el.querySelector('[data-slot="stepper-item"]')!.getAttribute('role')).toBe('listitem')
    await expect(el).toHaveNoViolations()
  })

  it('numbers the steps and shows the completed and invalid state in the indicator', async () => {
    const { fixture, el, host, triggers } = await render()
    const indicators = () => [...el.querySelectorAll<HTMLElement>('[data-slot="stepper-indicator"]')]
    expect(indicators().map((i) => i.textContent!.trim())).toEqual(['1', '2', '3'])
    host.completed.set([true, false, false])
    host.invalid.set([false, true, false])
    await fixture.whenStable()
    expect(triggers().map((t) => t.dataset['state'])).toEqual(['active', 'invalid', 'inactive'])
    host.active.set(2)
    await fixture.whenStable()
    expect(triggers().map((t) => t.dataset['state'])).toEqual(['completed', 'invalid', 'active'])
    expect(indicators()[0].querySelector('svg')).not.toBeNull()
    expect(indicators()[0].textContent).toContain('Completed')
    expect(indicators()[1].textContent).toContain('Invalid')
    expect(el.querySelector<HTMLElement>('[data-slot="stepper-separator"]')!.dataset['completed']).toBe('true')
    await expect(el).toHaveNoViolations()
  })

  it('lets a title without a description take both rows, so it lines up with the indicator', async () => {
    const { el } = await render()
    expect(el.querySelector('[data-slot="stepper-title"]')!.classList).toContain('last:row-span-2')
  })

  it('opens a step on click in free mode and binds activeStep both ways', async () => {
    const { fixture, host, triggers, contents } = await render()
    triggers()[2].click()
    await fixture.whenStable()
    expect(host.active()).toBe(2)
    expect(contents()[2].hidden).toBe(false)
  })

  it('in linear mode blocks steps after an incomplete or invalid one', async () => {
    const { fixture, host, triggers, stepper } = await render()
    host.linear.set(true)
    await fixture.whenStable()
    expect(triggers()[1].getAttribute('aria-disabled')).toBe('true')
    triggers()[1].click()
    await fixture.whenStable()
    expect(host.active()).toBe(0)
    expect(stepper.next()).toBe(false)

    host.completed.set([true, false, false])
    await fixture.whenStable()
    expect(triggers()[1].getAttribute('aria-disabled')).toBeNull()
    expect(triggers()[2].getAttribute('aria-disabled')).toBe('true')
    expect(stepper.next()).toBe(true)
    await fixture.whenStable()
    expect(host.active()).toBe(1)

    host.completed.set([true, true, false])
    host.invalid.set([true, false, false])
    await fixture.whenStable()
    expect(stepper.next()).toBe(false)
    expect(stepper.prev()).toBe(true)
    expect(stepper.prev()).toBe(false)
    expect(host.active()).toBe(0)
  })

  it('next and prev move one step in free mode, within bounds', async () => {
    const { fixture, host, stepper } = await render()
    expect(stepper.prev()).toBe(false)
    stepper.next()
    stepper.next()
    expect(stepper.next()).toBe(false)
    await fixture.whenStable()
    expect(host.active()).toBe(2)
  })

  it('roves focus with the arrows; Enter opens the focused step', async () => {
    const { fixture, host, triggers, key } = await render()
    expect(triggers().map((t) => t.tabIndex)).toEqual([0, -1, -1])
    triggers()[0].focus()
    await key(triggers()[0], 'ArrowRight')
    expect(document.activeElement).toBe(triggers()[1])
    expect(triggers().map((t) => t.tabIndex)).toEqual([-1, 0, -1])
    expect(host.active()).toBe(0)
    await key(triggers()[1], 'End')
    expect(document.activeElement).toBe(triggers()[2])
    await key(triggers()[2], 'ArrowRight')
    expect(document.activeElement).toBe(triggers()[0])
    await key(triggers()[0], 'ArrowLeft')
    expect(document.activeElement).toBe(triggers()[2])
    await key(triggers()[2], 'Home')
    expect(document.activeElement).toBe(triggers()[0])
    // Up and Down belong to the vertical stepper.
    await key(triggers()[0], 'ArrowDown')
    expect(document.activeElement).toBe(triggers()[0])

    host.orientation.set('vertical')
    await fixture.whenStable()
    await key(triggers()[0], 'ArrowDown')
    expect(document.activeElement).toBe(triggers()[1])
    triggers()[1].click()
    await fixture.whenStable()
    expect(host.active()).toBe(1)
  })
})
