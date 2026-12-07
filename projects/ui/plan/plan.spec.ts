import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvPlan, IvPlanStep } from '@inlaylab/ivorie/plan'

@Component({ imports: [IvPlan], template: `<iv-plan [steps]="steps()" />` })
class Host {
  steps = signal<IvPlanStep[]>([
    { title: 'Read the logs', status: 'done' },
    { title: 'Find the cause', status: 'running' },
    { title: 'Write a fix', status: 'pending' },
  ])
}

describe('IvPlan', () => {
  it('lists the steps with their status in words and counts the done ones', async () => {
    const fixture = TestBed.createComponent(Host)
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const steps = [...el.querySelectorAll('li')]
    expect(steps.map((s) => s.dataset['status'])).toEqual(['done', 'running', 'pending'])
    expect(steps[0].textContent).toContain('Done:')
    expect(el.querySelector('[role="status"]')!.textContent).toBe('1 of 3 done')
    await expect(el).toHaveNoViolations()

    fixture.componentInstance.steps.update((s) => s.map((step) => ({ ...step, status: 'done' as const })))
    await fixture.whenStable()
    expect(el.querySelector('[role="status"]')!.textContent).toBe('3 of 3 done')
  })
})
