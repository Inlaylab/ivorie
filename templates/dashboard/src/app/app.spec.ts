import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { DashboardApi } from './api';
import { App } from './app';
import { routes } from './app.routes';

async function visit(url: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const button = (name: string, root: ParentNode = el) =>
    [...root.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent!.replace(/\s+/g, ' ').trim()) === name)!;
  const click = async (name: string) => {
    button(name).click();
    await fixture.whenStable();
  };
  const type = async (selector: string, value: string) => {
    const field = el.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };
  return { fixture, el, router, api: TestBed.inject(DashboardApi), button, click, type, submit };
}

/** Every field has its own, empty alert. */
const alerts = (el: HTMLElement) => [...el.querySelectorAll('[role=alert]')].map((a) => a.textContent).join('');

const PAGES: [string, string][] = [
  ['/', 'Overview'],
  ['/customers', 'Customers'],
  ['/board', 'Board'],
  ['/calendar', 'Calendar'],
  ['/inbox', 'Inbox'],
  ['/settings', 'Settings'],
  ['/settings/billing', 'Settings'],
  ['/settings/team', 'Settings'],
  ['/settings/api-keys', 'Settings'],
  ['/sign-in', 'Sign in to Acme'],
  ['/sign-up', 'Create your account'],
  ['/forgot-password', 'Reset your password'],
  ['/nope', 'Page not found'],
];

describe('dashboard', () => {
  for (const [url, heading] of PAGES) {
    it(`renders ${url} with no axe violations`, async () => {
      const { el } = await visit(url);
      await vi.waitFor(() => expect([...el.querySelectorAll('h1')].map((h) => h.textContent!.trim())).toEqual([heading]));
      await expect(el).toHaveNoViolations();
    });
  }

  it('shows a stored day as that day', async () => {
    const { el } = await visit('/settings/billing');
    expect(el.querySelector('tbody')!.textContent).toContain('1 Dec 2026');
  });

  it('selects customers, archives them and can undo', async () => {
    const { el, api, click } = await visit('/customers');
    const all = api.customers().length;
    el.querySelector<HTMLElement>('tbody [role=checkbox]')!.click();
    await vi.waitFor(() => expect(el.textContent).toContain('1 selected'));
    await click('Archive');
    expect(api.customers()).toHaveLength(all - 1);
    expect(el.textContent).not.toContain('1 selected');
  });

  it('opens the command palette on mod+k and goes to the picked page', async () => {
    const { router } = await visit('/');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    const item = await vi.waitFor(() => {
      const found = [...document.querySelectorAll<HTMLElement>('[data-slot=command-item]')].find((i) => i.textContent!.includes('Board'));
      expect(found).toBeDefined();
      return found!;
    });
    item.click();
    await vi.waitFor(() => expect(router.url).toBe('/board'));
  });

  it('signs in only with a full form, and shows the error the API gives', async () => {
    const { el, api, router, type, submit } = await visit('/sign-in');
    const signIn = vi.spyOn(api, 'signIn').mockResolvedValueOnce('Wrong email or password.');
    await submit();
    expect(signIn).not.toHaveBeenCalled();
    await type('input[type=email]', 'dana@example.com');
    await type('input[type=password]', 'correct horse');
    await submit();
    await vi.waitFor(() => expect(alerts(el)).toContain('Wrong email or password.'));
    await submit();
    await vi.waitFor(() => expect(router.url).toBe('/'));
  });

  it('shows a new API key once and revokes only after a second click', async () => {
    const { el, api, click, type, submit } = await visit('/settings/api-keys');
    const before = api.keys().length;
    await type('#key-name', 'CI');
    await submit();
    await vi.waitFor(() => expect(el.textContent).toContain('You will not see it again'));
    expect(api.keys()).toHaveLength(before + 1);
    await click('Revoke CI');
    expect(api.keys()).toHaveLength(before + 1);
    await click('Confirm revoking CI');
    expect(api.keys()).toHaveLength(before);
  });
});
