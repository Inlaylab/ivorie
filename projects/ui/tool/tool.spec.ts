import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { IvTool, IvToolKind, IvToolStatus } from '@inlaylab/ivorie/tool'

@Component({
  imports: [IvTool],
  template: `<iv-tool name="run_command" [status]="status()" [kind]="kind()" [args]="args()" [result]="result()" (approve)="log.push('approve')" (deny)="log.push('deny')" />`,
})
class Host {
  status = signal<IvToolStatus>('done')
  kind = signal<IvToolKind>('generic')
  args = signal<unknown>({ path: 'a.ts' })
  result = signal<unknown>('ok')
  log: string[] = []
}

async function render(set: (host: Host) => void = () => {}) {
  const fixture = TestBed.createComponent(Host)
  set(fixture.componentInstance)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  return { fixture, el, button: el.querySelector('button')! }
}

describe('IvTool', () => {
  it('is closed with its name and status, and shows input and output as text', async () => {
    const { el, button } = await render()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.textContent).toContain('run_command')
    expect(button.textContent).toContain('Done')
    expect(el.querySelector('[data-slot="tool-input"]')!.textContent).toContain('"path": "a.ts"')
    expect(el.querySelector('[data-slot="tool-output"]')!.textContent).toBe('ok')
    await expect(el).toHaveNoViolations()
  })

  it('its toggle is at least a 24px target (WCAG 2.5.8)', async () => {
    const { button } = await render()
    expect(button.className).toContain('min-h-6')
  })

  it('opens when it needs approval and emits the answer', async () => {
    const { fixture, el, button } = await render((h) => h.status.set('approval'))
    expect(button.getAttribute('aria-expanded')).toBe('true')
    const [deny, approve] = el.querySelectorAll<HTMLButtonElement>('[data-slot="tool-approval"] button')
    approve.click()
    deny.click()
    expect(fixture.componentInstance.log).toEqual(['approve', 'deny'])
    await expect(el).toHaveNoViolations()
  })

  it('renders a terminal command, a diff and search results', async () => {
    const { fixture, el } = await render((h) => {
      h.kind.set('terminal')
      h.args.set({ command: 'npm test' })
    })
    expect(el.querySelector('[data-slot="tool-output"]')!.textContent).toBe('$ npm test\nok')

    fixture.componentInstance.kind.set('diff')
    fixture.componentInstance.result.set('-old\n+new')
    await fixture.whenStable()
    expect(el.querySelectorAll('[data-slot="tool-output"] span')).toHaveLength(2)

    fixture.componentInstance.kind.set('search')
    fixture.componentInstance.result.set([{ title: 'Docs', url: 'https://example.com' }])
    await fixture.whenStable()
    expect(el.querySelector('[data-slot="tool-output"] a')!.getAttribute('href')).toBe('https://example.com')
  })
})
