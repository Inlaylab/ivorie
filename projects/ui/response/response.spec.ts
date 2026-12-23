import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { IvResponse, provideIvMarkdown } from '@inlaylab/ivorie/response'

@Component({
  imports: [IvResponse],
  template: `<iv-response [content]="content()" [streaming]="streaming()" class="text-base" />`,
})
class Host {
  content = signal('')
  streaming = signal(false)
}

async function render(content: string, streaming = false) {
  const fixture = TestBed.createComponent(Host)
  fixture.componentInstance.content.set(content)
  fixture.componentInstance.streaming.set(streaming)
  await fixture.whenStable()
  const el = fixture.nativeElement.querySelector('[data-slot="response"]') as HTMLElement
  return { fixture, el, host: fixture.componentInstance }
}

describe('IvResponse', () => {
  it('without a Markdown renderer, shows plain text: escaped, in paragraphs, with line breaks', async () => {
    const { el, fixture } = await render('Hello <b>world</b>\nnext line\n\nSecond')
    const paragraphs = [...el.querySelectorAll('p')]
    expect(paragraphs.map((p) => p.innerHTML)).toEqual(['Hello &lt;b&gt;world&lt;/b&gt;<br>next line', 'Second'])
    expect(el.querySelector('b')).toBeNull()
    expect(el.classList).toContain('text-base')
    await expect(fixture.nativeElement).toHaveNoViolations()
  })

  it('renders through the provided Markdown function, and Angular strips unsafe HTML', async () => {
    TestBed.configureTestingModule({
      providers: [provideIvMarkdown(() => '<p onclick="steal()">ok</p><script>steal()</script><a href="javascript:steal()">x</a>')],
    })
    const { el } = await render('anything')
    expect(el.querySelector('p')!.textContent).toBe('ok')
    expect(el.querySelector('p')!.hasAttribute('onclick')).toBe(false)
    expect(el.querySelector('script')).toBeNull()
    // Angular prefixes the address with `unsafe:`, so the browser no longer runs it.
    expect(el.querySelector('a')!.getAttribute('href')).not.toMatch(/^javascript:/)
  })

  it('while streaming, closes open Markdown before rendering, and marks itself busy', async () => {
    const markdown = vi.fn((md: string) => `<p>${md}</p>`)
    TestBed.configureTestingModule({ providers: [provideIvMarkdown(markdown)] })
    const { el, host, fixture } = await render('Some **bold', true)
    expect(markdown).toHaveBeenLastCalledWith('Some **bold**')
    expect([el.getAttribute('aria-busy'), el.hasAttribute('data-streaming')]).toEqual(['true', true])
    host.streaming.set(false)
    await fixture.whenStable()
    expect(markdown).toHaveBeenLastCalledWith('Some **bold')
    expect(el.getAttribute('aria-busy')).toBe('false')
  })
})
