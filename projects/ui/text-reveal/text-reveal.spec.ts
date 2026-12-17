import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvTextReveal } from './text-reveal';

@Component({
  imports: [IvTextReveal],
  template: `<p><iv-text-reveal [text]="text()" [by]="by()" stagger="40" /></p>`,
})
class Host {
  readonly text = signal('Ship it today');
  readonly by = signal<'word' | 'letter'>('word');
}

describe('IvTextReveal', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-text-reveal') as HTMLElement;
    const parts = () => [...el.querySelectorAll<HTMLElement>('[data-slot="text-reveal-part"]')];
    const delays = () => parts().map((p) => p.style.animationDelay);
    return { fixture, el, parts, delays };
  }

  it('staggers the words and reads as one string', async () => {
    const { el, parts, delays, fixture } = await render();
    expect(parts().map((p) => p.textContent)).toEqual(['Ship ', 'it ', 'today']);
    expect(delays()).toEqual(['0ms', '40ms', '80ms']);
    expect(el.querySelector('.sr-only')!.textContent).toBe('Ship it today');
    expect(parts()[0].closest('[aria-hidden="true"]')).not.toBeNull();
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('animates only what is new when text is appended', async () => {
    const { parts, delays, fixture } = await render();
    const first = parts()[0];
    fixture.componentInstance.text.set('Ship it today and rest');
    await fixture.whenStable();
    expect(parts()[0]).toBe(first);
    expect(delays().slice(3)).toEqual(['0ms', '40ms']);
  });

  it('can go letter by letter', async () => {
    const { parts, fixture } = await render();
    fixture.componentInstance.by.set('letter');
    fixture.componentInstance.text.set('Go');
    await fixture.whenStable();
    expect(parts().map((p) => p.textContent)).toEqual(['G', 'o']);
  });
});
