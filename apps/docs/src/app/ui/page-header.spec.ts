import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './page-header';

@Component({
  imports: [PageHeader],
  template: `<docs-page-header heading="Button" lead="A styled button or link."><button actions type="button">Copy</button></docs-page-header>`,
})
class Host {}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('PageHeader', () => {
  it('has one h1 on the shared scale, the lead, and the projected actions in their row', async () => {
    const el = await render();
    const h1s = el.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent!.trim()).toBe('Button');
    expect(h1s[0].className).toContain('docs-title');
    expect(el.querySelector('[data-slot=page-header-lead]')!.textContent!.trim()).toBe('A styled button or link.');
    expect(el.querySelector('[data-slot=page-header-actions] button')!.textContent).toBe('Copy');
  });

  it('puts no title attribute on the host, so the header shows no tooltip', async () => {
    const el = await render();
    expect(el.querySelector('docs-page-header')!.hasAttribute('title')).toBe(false);
  });

  it('has no axe violations', async () => {
    const el = await render();
    await expect(el).toHaveNoViolations();
  });
});
