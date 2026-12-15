import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { IV_DESCRIPTION_LIST_IMPORTS } from './description-list';

@Component({
  imports: [IV_DESCRIPTION_LIST_IMPORTS],
  template: `
    <dl ivDescriptionList [orientation]="orientation()">
      <div ivDescriptionItem><dt ivDescriptionTerm>Plan</dt><dd ivDescriptionDetails>Team</dd></div>
      <div ivDescriptionItem><dt ivDescriptionTerm>Seats</dt><dd ivDescriptionDetails>12</dd></div>
    </dl>
  `,
})
class Host {
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
}

describe('Description list', () => {
  it('pairs terms and details', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const list = el.querySelector('dl')!;
    expect(list.dataset['slot']).toBe('description-list');
    expect(list.dataset['orientation']).toBe('horizontal');
    expect(el.querySelectorAll('[data-slot="description-item"]').length).toBe(2);
    expect(el.querySelector('dt')!.className).toContain('cn-description-term');
    expect(el.querySelector('dd')!.className).toContain('cn-description-details');
    await expect(el).toHaveNoViolations();
    fixture.componentInstance.orientation.set('vertical');
    await fixture.whenStable();
    expect(list.dataset['orientation']).toBe('vertical');
  });
});
