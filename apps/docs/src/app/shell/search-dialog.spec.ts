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

  it('Ask AI: a typed question goes to Claude or ChatGPT with the llms.txt of the site', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SearchDialog);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const ask = () => [...el.querySelectorAll<HTMLElement>('[data-testid="ask-ai"]')];
    expect(ask().length).toBe(0);
    const input = el.querySelector<HTMLInputElement>('input')!;
    input.value = 'how do I theme a dialog';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(ask().map((a) => a.textContent!.trim())).toEqual(['Ask Claude: how do I theme a dialog', 'Ask ChatGPT: how do I theme a dialog']);
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    ask()[0].click();
    const url = new URL(open.mock.calls[0][0] as string);
    expect(url.origin).toBe('https://claude.ai');
    expect(url.searchParams.get('q')).toBe('Read https://inlaylab.github.io/ivorie/llms.txt, then answer this about Ivorie: how do I theme a dialog');
    expect(open.mock.calls[0][2]).toBe('noopener');
    open.mockRestore();
  });
});
