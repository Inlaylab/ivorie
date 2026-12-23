import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvProgressiveBlur } from './progressive-blur';

@Component({
  imports: [IvProgressiveBlur],
  template: `<div><iv-progressive-blur /><iv-progressive-blur side="top" class="h-24" /></div>`,
})
class Host {}

describe('IvProgressiveBlur', () => {
  it('layers a growing blur toward one edge', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [bottom, top] = fixture.nativeElement.querySelectorAll('iv-progressive-blur') as NodeListOf<HTMLElement>;
    expect(bottom.dataset['side']).toBe('bottom');
    expect(bottom.getAttribute('aria-hidden')).toBe('true');
    const layers = [...bottom.querySelectorAll<HTMLElement>('div')];
    expect(layers.map((l) => l.style.getPropertyValue('--iv-blur'))).toEqual(['1px', '2px', '4px', '8px']);
    expect(layers[0].style.getPropertyValue('--iv-blur-to')).toBe('bottom');
    expect(top.querySelector('div')!.style.getPropertyValue('--iv-blur-to')).toBe('top');
    expect(top.className).toContain('h-24');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });
});
