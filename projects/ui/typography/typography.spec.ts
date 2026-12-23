import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvHeading, IvProse } from './typography';

@Component({
  imports: [IvHeading, IvProse],
  template: `
    <h1 ivHeading>Release notes</h1>
    <h2 ivHeading="h3" class="mt-2">Fixes</h2>
    <article ivProse class="max-w-none"><p>See the <a href="/log">log</a>.</p></article>
  `,
})
class Host {}

describe('Typography', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('takes the look from the tag, or from the value given', async () => {
    const el = await render();
    expect(el.querySelector('h1')!.dataset['level']).toBe('h1');
    expect(el.querySelector('h1')!.className).toContain('cn-heading');
    expect(el.querySelector('h2')!.dataset['level']).toBe('h3');
    expect(el.querySelector('h2')!.className).toContain('mt-2');
  });

  it('styles long text and has no violations', async () => {
    const el = await render();
    const prose = el.querySelector('article')!;
    expect(prose.dataset['slot']).toBe('prose');
    expect(prose.className).toContain('cn-prose');
    expect(prose.className).toContain('max-w-none');
    await expect(el).toHaveNoViolations();
  });
});
