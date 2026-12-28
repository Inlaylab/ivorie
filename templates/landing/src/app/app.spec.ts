import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { SiteApi } from './site';

async function visit(url: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
  const fixture = TestBed.createComponent(App);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const type = (selector: string, value: string) => {
    const field = el.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };
  return { fixture, el, type, submit };
}

const PAGES: [string, string][] = [
  ['/', 'Ship every pull request to its own environment'],
  ['/blog', 'Blog'],
  ['/blog/preview-environments', 'A preview environment for every pull request'],
  ['/changelog', 'Changelog'],
  ['/contact', 'Contact us'],
  ['/waitlist', 'Join the waitlist'],
  ['/privacy', 'Privacy policy'],
  ['/terms', 'Terms of service'],
  ['/nope', 'Page not found'],
  ['/blog/nope', 'Page not found'],
];

describe('landing', () => {
  for (const [url, heading] of PAGES) {
    it(`renders ${url} with no axe violations`, async () => {
      const { el } = await visit(url);
      await vi.waitFor(() => expect([...el.querySelectorAll('h1')].map((h) => h.textContent!.trim())).toEqual([heading]));
      await expect(el).toHaveNoViolations();
    });
  }

  it('says that logos and quotes are samples, and has one light field', async () => {
    const { el } = await visit('/');
    expect(el.textContent).toContain('Sample company names');
    expect(el.textContent).toContain('Sample quotes');
    await vi.waitFor(() => expect(el.querySelectorAll('iv-light-field')).toHaveLength(1));
  });

  it('the hero shows the product beside its pitch: the preview a pull request gets', async () => {
    const { el } = await visit('/');
    await vi.waitFor(() => expect(el.querySelector('iv-light-field [data-testid="hero-product"]')).not.toBeNull());
    const product = el.querySelector('[data-testid="hero-product"]')!;
    expect(product.tagName).toBe('FIGURE');
    expect(product.querySelector('figcaption')!.textContent).toContain('Sample');
    expect(product.textContent).toMatch(/preview\.acme\.dev/);
  });

  // Angular drops a space that stands alone between two tags.
  it('keeps the space between words in separate tags', async () => {
    const { el } = await visit('/');
    await vi.waitFor(() => expect(el.querySelector('[data-testid="hero-product"] p')?.textContent).toBe('Acme commented'));
    await vi.waitFor(() => expect(el.querySelector('#pricing li p')?.textContent).toBe('$0 a month'));
  });

  it('joins the waitlist only with a valid email', async () => {
    const { el, type, submit } = await visit('/waitlist');
    const join = vi.spyOn(TestBed.inject(SiteApi), 'joinWaitlist');
    type('input[type=email]', 'nope');
    await submit();
    expect(join).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Enter a valid email.');
    type('input[type=email]', 'dana@example.com');
    await submit();
    await vi.waitFor(() => expect(el.querySelector('[role=status]')!.textContent).toContain('on the list'));
  });

  it('keeps the message and says so when sending fails', async () => {
    const { el, type, submit } = await visit('/contact');
    vi.spyOn(TestBed.inject(SiteApi), 'sendMessage').mockRejectedValue(new Error('offline'));
    type('#name', 'Dana');
    type('input[type=email]', 'dana@example.com');
    type('textarea', 'How do I move a project?');
    await submit();
    await vi.waitFor(() => expect([...el.querySelectorAll('[role=alert]')].map((a) => a.textContent).join('')).toContain('did not send'));
    expect(el.querySelector('textarea')!.value).toBe('How do I move a project?');
  });
});
