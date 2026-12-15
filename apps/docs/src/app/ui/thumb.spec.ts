import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Thumb } from './thumb';

describe('Thumb', () => {
  it('is a lazy light and dark picture with a fixed size, named by the text beside it', async () => {
    const fixture = TestBed.createComponent(Thumb);
    fixture.componentRef.setInput('kind', 'block');
    fixture.componentRef.setInput('name', 'login-01');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [light, dark] = [...el.querySelectorAll('img')];
    expect(light.getAttribute('src')).toBe('thumbs/block/login-01-light.webp');
    expect(dark.getAttribute('src')).toBe('thumbs/block/login-01-dark.webp');
    expect(light.className).toContain('dark:hidden');
    expect(dark.className).toContain('dark:block');
    for (const img of [light, dark]) {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('alt')).toBe('');
      expect([img.getAttribute('width'), img.getAttribute('height')]).toEqual(['640', '400']);
    }
    await expect(el).toHaveNoViolations();
    // On the first screen a lazy picture loads too late.
    fixture.componentRef.setInput('eager', true);
    await fixture.whenStable();
    expect(light.getAttribute('loading')).toBe('eager');
  });
});
