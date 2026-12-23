import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvCopyButton } from './copy-button';

@Component({
  imports: [IvCopyButton],
  template: `
    <button ivCopyButton value="sk_live_1"></button>
    <button ivCopyButton value="npm i ivorie" label="Copy command" size="sm">Copy</button>
  `,
})
class Host {}

describe('IvCopyButton', () => {
  const written: string[] = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (t: string) => void written.push(t) },
  });

  it('copies its value, shows done and announces it', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [icon, text] = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    expect(icon.type).toBe('button');
    expect(icon.getAttribute('aria-label')).toBe('Copy');
    expect(text.getAttribute('aria-label')).toBe('Copy command');
    expect(text.textContent).toContain('Copy');
    await expect(fixture.nativeElement).toHaveNoViolations();

    icon.click();
    await Promise.resolve();
    await fixture.whenStable();
    expect(written).toContain('sk_live_1');
    expect(icon.hasAttribute('data-copied')).toBe(true);
    expect(icon.getAttribute('aria-label')).toBe('Copied');
    expect(icon.querySelector('[aria-live="polite"]')!.textContent).toBe('Copied');
  });
});
