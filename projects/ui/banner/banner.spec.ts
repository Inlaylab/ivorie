import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IV_BANNER_IMPORTS } from './banner';

@Component({
  imports: [IV_BANNER_IMPORTS],
  template: `
    <iv-banner [(open)]="open" aria-label="Maintenance" variant="destructive">
      <p>Read only on Sunday.</p>
      <button ivBannerClose></button>
    </iv-banner>
  `,
})
class Host {
  readonly open = signal(true);
}

describe('Banner', () => {
  it('is a named region that the close button dismisses', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-banner') as HTMLElement;
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-label')).toBe('Maintenance');
    expect(el.dataset['variant']).toBe('destructive');
    expect(el.hidden).toBe(false);
    const close = el.querySelector('button')!;
    expect(close.getAttribute('aria-label')).toBe('Dismiss');
    await expect(fixture.nativeElement).toHaveNoViolations();

    close.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(el.hidden).toBe(true);
  });
});
