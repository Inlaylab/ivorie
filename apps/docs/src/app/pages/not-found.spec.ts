import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import NotFoundPage from './not-found';

async function render() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(NotFoundPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('NotFoundPage', () => {
  it('says the page does not exist, draws a broken path, and links to Installation and Components', async () => {
    const el = await render();
    expect(el.querySelector('h1')!.textContent).toContain('This page does not exist');
    expect(el.querySelector('docs-line-lost svg[role="img"]')).not.toBeNull();
    const hrefs = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/docs/installation', '/docs/components']);
  });

  it('says nothing that fits only one kind of page: the same 404 serves docs and blocks', async () => {
    const el = await render();
    expect(el.textContent).not.toContain('/docs/<name>');
  });

  it('offers search as a third way back: the button opens the site search, as Ctrl K does', async () => {
    const el = await render();
    const keys = vi.fn();
    document.addEventListener('keydown', keys);
    const button = [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Search the docs'))!;
    button.click();
    document.removeEventListener('keydown', keys);
    const e = keys.mock.calls[0][0] as KeyboardEvent;
    expect([e.key, e.ctrlKey]).toEqual(['k', true]);
  });

  it('follows the site mode, as the Home hero: black in dark, the white page in light', async () => {
    const cls = (await render()).classList;
    expect(cls).toContain('docs-field-auto');
    expect(cls).not.toContain('docs-field');
    expect(cls).not.toContain('dark');
  });

  it('has no axe violations', async () => {
    await expect(await render()).toHaveNoViolations();
  });
});
