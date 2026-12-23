import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvSpotlight } from './spotlight';

@Component({ imports: [IvSpotlight], template: `<div ivSpotlight><a href="/p">Project</a></div>` })
class Host {}

describe('IvSpotlight', () => {
  it('keeps the pointer position for the theme to light', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('div') as HTMLElement;
    el.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 60, clientY: 50 }));
    expect(el.style.getPropertyValue('--iv-spot-x')).toBe('50px');
    expect(el.style.getPropertyValue('--iv-spot-y')).toBe('30px');
    expect(el.className).toContain('cn-spotlight');
    expect(el.hasAttribute('data-spotlight')).toBe(true);
    await expect(fixture.nativeElement).toHaveNoViolations();
  });
});
