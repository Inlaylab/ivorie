import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvPattern } from './pattern';

@Component({
  imports: [IvPattern],
  template: `<div><iv-pattern /><iv-pattern variant="grid" fade class="opacity-50" /><p>Ready</p></div>`,
})
class Host {}

describe('IvPattern', () => {
  it('is a decorative background, dots by default', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [dots, grid] = fixture.nativeElement.querySelectorAll('iv-pattern') as NodeListOf<HTMLElement>;
    expect(dots.dataset['slot']).toBe('pattern');
    expect(dots.dataset['variant']).toBe('dots');
    expect(dots.hasAttribute('data-fade')).toBe(false);
    expect(dots.getAttribute('aria-hidden')).toBe('true');
    expect(grid.dataset['variant']).toBe('grid');
    expect(grid.hasAttribute('data-fade')).toBe(true);
    expect(grid.className).toContain('opacity-50');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });
});
