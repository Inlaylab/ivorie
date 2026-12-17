import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvReveal } from './reveal';

@Component({ imports: [IvReveal], template: `<section ivReveal><h2>Pricing</h2></section>` })
class Host {}

describe('IvReveal', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement.querySelector('section') as HTMLElement };
  }

  it('leaves content on screen alone', async () => {
    const { el, fixture } = await render();
    page.see(true);
    expect(el.hasAttribute('data-reveal')).toBe(false);
    expect(el.className).toContain('cn-reveal');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('hides content below the screen and shows it once', async () => {
    const { el } = await render();
    page.see(false);
    expect(el.dataset['reveal']).toBe('hidden');
    page.see(true);
    expect(el.dataset['reveal']).toBe('shown');
  });

  it('never hides under reduced motion', async () => {
    page.state.reduced = true;
    const { el } = await render();
    page.see(false);
    expect(el.hasAttribute('data-reveal')).toBe(false);
  });
});
