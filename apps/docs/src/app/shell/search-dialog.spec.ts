import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { SearchDialog } from './search-dialog';

describe('SearchDialog', () => {
  it('lists pages and blocks, and a pick navigates there', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const go = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SearchDialog);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const items = [...el.querySelectorAll<HTMLElement>('[data-slot="command-item"]')];
    expect(items.some((i) => i.textContent!.includes('Button'))).toBe(true);
    expect(items.some((i) => i.textContent!.includes('Login 01'))).toBe(true);
    // A long description never cuts the name: only the description truncates.
    for (const item of items) {
      const [title, description] = item.querySelectorAll('[data-testid="result"] > span');
      expect(title.classList).not.toContain('truncate');
      expect(description.classList).toContain('truncate');
    }
    items.find((i) => i.textContent!.trim().startsWith('Button'))!.click();
    expect(go).toHaveBeenCalledWith('/docs/button');
  });
});
