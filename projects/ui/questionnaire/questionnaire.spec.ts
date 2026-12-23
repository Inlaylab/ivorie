import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IV_QUESTIONNAIRE_IMPORTS } from '@inlaylab/ivorie/questionnaire'

@Component({
  imports: [IV_QUESTIONNAIRE_IMPORTS],
  template: `
    <form ivQuestionnaire [shortcuts]="shortcuts()" [(item)]="item" (submitted)="onSubmit($event)">
      <iv-questionnaire-progress />
      <fieldset ivQuestionnaireItem name="stack" required [multiple]="multiple()">
        <legend ivQuestionnaireTitle>Which stack?</legend>
        <p ivQuestionnaireDescription>Pick one.</p>
        <iv-questionnaire-choices>
          <label ivQuestionnaireChoice value="angular">Angular</label>
          <label ivQuestionnaireChoice value="react">
            React
            <iv-questionnaire-choice-description>A library</iv-questionnaire-choice-description>
          </label>
          <input ivQuestionnaireInput aria-label="Another answer" />
        </iv-questionnaire-choices>
        <p ivQuestionnaireError></p>
      </fieldset>
      <fieldset ivQuestionnaireItem name="detail">
        <legend ivQuestionnaireTitle>How much detail?</legend>
        <iv-questionnaire-choices>
          <label ivQuestionnaireChoice value="focused">Focused</label>
          <label ivQuestionnaireChoice value="complete">Complete</label>
        </iv-questionnaire-choices>
        <p ivQuestionnaireError></p>
      </fieldset>
      <iv-questionnaire-actions>
        <button ivQuestionnairePrevious></button>
        <button ivQuestionnaireSkip></button>
        <button ivQuestionnaireNext></button>
        <button ivQuestionnaireSubmit></button>
      </iv-questionnaire-actions>
    </form>
  `,
})
class Host {
  shortcuts = signal<'letters' | 'numbers' | null>(null)
  multiple = signal(false)
  item = signal<string | null>(null)
  answers: FormData[] = []
  onSubmit(event: SubmitEvent) {
    event.preventDefault()
    this.answers.push(new FormData(event.target as HTMLFormElement))
  }
}

async function render(setup?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host)
  setup?.(fixture.componentInstance)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const q = <T extends Element = HTMLElement>(s: string) => el.querySelector(s) as unknown as T
  const items = () => [...el.querySelectorAll<HTMLFieldSetElement>('fieldset')]
  const button = (slot: string) => q<HTMLButtonElement>(`[data-slot="questionnaire-${slot}"]`)
  const choice = (value: string) => q<HTMLInputElement>(`input[value="${value}"]`)
  return { fixture, el, host: fixture.componentInstance, q, items, button, choice, stable: () => fixture.whenStable() }
}

describe('IvQuestionnaire', () => {
  it('shows one question at a time, with progress, radios and its description', async () => {
    const { el, q, items, button, choice } = await render()
    const progress = q('[data-slot="questionnaire-progress"]')
    expect(progress.getAttribute('role')).toBe('progressbar')
    expect(progress.getAttribute('aria-valuetext')).toBe('Question 1 of 2')
    expect(progress.textContent!.trim()).toBe('Question 1 of 2')
    const [first, second] = items()
    expect([first.hidden, second.hidden, second.hasAttribute('inert')]).toEqual([false, true, true])
    expect(first.dataset['active']).toBe('')
    const description = q('[data-slot="questionnaire-description"]')
    expect(first.getAttribute('aria-describedby')).toBe(description.id)
    expect([choice('angular').type, choice('angular').name]).toEqual(['radio', 'stack'])
    expect(button('next').hidden).toBe(false)
    expect([button('previous').hidden, button('skip').hidden, button('submit').hidden]).toEqual([true, true, true])
    expect(button('next').textContent!.trim()).toBe('Next')
    await expect(el).toHaveNoViolations()
  })

  it('will not move past a required question until it is answered', async () => {
    const { items, button, choice, q, stable, host } = await render()
    button('next').click()
    await stable()
    const error = q('[data-slot="questionnaire-error"]')
    expect(error.hidden).toBe(false)
    expect(error.getAttribute('role')).toBe('alert')
    expect(error.textContent!.trim()).toBe('Choose an answer to continue.')
    expect(items()[0].getAttribute('aria-invalid')).toBe('true')
    expect(items()[0].getAttribute('aria-describedby')).toContain(error.id)
    expect(document.activeElement).toBe(choice('angular'))
    choice('react').click()
    await stable()
    expect(choice('react').closest('label')!.hasAttribute('data-checked')).toBe(true)
    button('next').click()
    await stable()
    expect(host.item()).toBe('detail')
    expect(items()[1].hidden).toBe(false)
    expect(document.activeElement).toBe(items()[1])
    expect([button('previous').hidden, button('skip').hidden, button('next').hidden, button('submit').hidden]).toEqual([
      false,
      false,
      true,
      false,
    ])
  })

  it('skips an optional question and submits the answers as form data', async () => {
    const { host, button, choice, stable } = await render()
    choice('angular').click()
    button('next').click()
    await stable()
    button('skip').click()
    await stable()
    await new Promise((r) => queueMicrotask(() => r(null)))
    expect(host.answers.length).toBe(1)
    expect(host.answers[0].get('stack')).toBe('angular')
    expect(host.answers[0].has('detail')).toBe(false)
  })

  it('on submit, returns to the first unanswered required question', async () => {
    const { host, button, stable } = await render((h) => h.item.set('detail'))
    button('submit').click()
    await stable()
    expect(host.answers.length).toBe(0)
    expect(host.item()).toBe('stack')
  })

  it('a typed answer counts as an answer and joins the form data under the question name', async () => {
    const { host, q, button, stable } = await render()
    const input = q<HTMLInputElement>('[data-slot="questionnaire-input"]')
    expect(input.name).toBe('')
    input.value = 'Vue'
    input.dispatchEvent(new Event('input'))
    await stable()
    expect(input.name).toBe('stack')
    expect(input.dataset['filled']).toBe('')
    button('next').click()
    await stable()
    // An optional question must be answered or skipped before the form submits.
    button('submit').click()
    await stable()
    expect(host.answers.length).toBe(0)
    button('skip').click()
    await stable()
    expect(host.answers[0].get('stack')).toBe('Vue')
  })

  it('letter shortcuts pick a choice; the arrows move between questions', async () => {
    const { el, choice, host, stable, q } = await render((h) => h.shortcuts.set('letters'))
    expect(q('[data-slot="questionnaire-choice-shortcut"]').textContent!.trim()).toBe('A')
    expect(choice('react').closest('label')!.dataset['shortcut']).toBe('B')
    const form = el.querySelector('form')!
    const key = (k: string, target: Element = form) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
    key('b')
    await stable()
    expect(choice('react').checked).toBe(true)
    // On a radio the arrows stay native (they move within the group).
    key('ArrowRight', choice('react'))
    await stable()
    expect(host.item()).toBe(null)
    key('ArrowRight')
    await stable()
    expect(host.item()).toBe('detail')
    key('ArrowLeft', el.querySelectorAll('fieldset')[1])
    await stable()
    expect(host.item()).toBe('stack')
  })

  it('multiple turns the choices into checkboxes', async () => {
    const { choice, stable } = await render((h) => h.multiple.set(true))
    expect(choice('angular').type).toBe('checkbox')
    choice('angular').click()
    choice('react').click()
    await stable()
    expect([choice('angular').checked, choice('react').checked]).toEqual([true, true])
  })
})
