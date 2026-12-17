import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IvStatus } from './status';

@Component({
  imports: [IvStatus],
  template: `<iv-status [status]="status()">Payments API</iv-status>`,
})
class Host {
  readonly status = signal<'ok' | 'warn' | 'error' | 'busy' | 'off'>('ok');
}

describe('IvStatus', () => {
  it('shows a dot for the state beside its label', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-status') as HTMLElement;
    expect(el.dataset['slot']).toBe('status');
    expect(el.dataset['status']).toBe('ok');
    expect(el.querySelector('[data-slot="status-dot"]')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toContain('Payments API');
    await expect(fixture.nativeElement).toHaveNoViolations();
    fixture.componentInstance.status.set('error');
    await fixture.whenStable();
    expect(el.dataset['status']).toBe('error');
  });
});
