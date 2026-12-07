import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { routes } from './app.routes';
import { ChatClient, MockChatClient } from './chat-client';

async function render(url: string) {
  const client = new MockChatClient();
  client.delay = 0;
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding()), { provide: ChatClient, useValue: client }],
  });
  const harness = await RouterTestingHarness.create(url);
  const el = () => harness.routeNativeElement!;
  const button = (name: string) =>
    [...el().querySelectorAll('button')].find((b) => b.textContent!.replace(/\s+/g, ' ').trim() === name || b.getAttribute('aria-label') === name)!;
  const send = async (text: string) => {
    const field = el().querySelector('textarea')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    el().querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await harness.fixture.whenStable();
  };
  return { harness, el, button, send, router: TestBed.inject(Router) };
}

describe('ai-chat', () => {
  it('starts a thread, streams the reply and continues after approval', async () => {
    const { el, button, send, router } = await render('/');
    await send('Make the orders page faster');
    await vi.waitFor(() => expect(router.url).toMatch(/^\/c\/local-/));
    await vi.waitFor(() => expect(el().textContent).toContain('2 sources'));
    expect(el().querySelectorAll('iv-tool')).toHaveLength(2);
    expect(el().querySelector('iv-plan')).not.toBeNull();
    expect(el().querySelector('iv-reasoning')).not.toBeNull();
    button('Approve').click();
    await vi.waitFor(() => expect(el().textContent).toContain('The migration ran.'));
  });

  it('opens and closes the artifact panel', async () => {
    const { harness, el, button } = await render('/c/welcome');
    button('Open release-notes.md markdown file').click();
    await harness.fixture.whenStable();
    expect(el().querySelector('aside')!.textContent).toContain('scheduled CSV exports');
    button('Close').click();
    await harness.fixture.whenStable();
    expect(el().querySelector('aside')).toBeNull();
  });

  it('keeps the thread usable on narrow screens', async () => {
    const { harness, el, button } = await render('/c/welcome');
    // Below 56rem the file panel covers the app instead of squeezing the thread.
    button('Open release-notes.md markdown file').click();
    await harness.fixture.whenStable();
    const panel = el().querySelector('aside')!;
    expect(panel.classList).toContain('@4xl:static');
    expect(panel.querySelector('[data-slot=code-block-copy-button]')).not.toBeNull();
  });

  it('fills the composer from a starter prompt', async () => {
    const { harness, el, button } = await render('/');
    button('Explain this stack trace').click();
    await harness.fixture.whenStable();
    expect(el().querySelector('textarea')!.value).toBe('Explain this stack trace');
  });

  it('has no axe violations', async () => {
    const { el } = await render('/c/welcome');
    await expect(el()).toHaveNoViolations();
  });
});
