import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { IV_HOTKEYS_IMPORTS, IvHotkeyKeys, IvHotkeys, IvHotkeysDialog } from './hotkeys';

function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

function asMac() {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X)');
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('IvHotkeys', () => {
  const service = () => TestBed.inject(IvHotkeys);

  it('runs a combo, prevents the default and can be removed', () => {
    const handler = vi.fn();
    const remove = service().add('mod+k', handler);
    expect(press('k', { ctrlKey: true }).defaultPrevented).toBe(true);
    press('k'); // no modifier
    press('K', { ctrlKey: true, shiftKey: true }); // extra shift
    press('k', { metaKey: true }); // Cmd is not mod here
    press('k', { ctrlKey: true, repeat: true });
    expect(handler).toHaveBeenCalledTimes(1);
    remove();
    expect(press('k', { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('reads mod as Cmd on a Mac, and Alt combos by physical key', () => {
    asMac();
    const handler = vi.fn();
    const alt = vi.fn();
    service().add('mod+k', handler);
    service().add('alt+n', alt);
    press('k', { ctrlKey: true });
    press('k', { metaKey: true });
    press('˜', { altKey: true, code: 'KeyN' });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(alt).toHaveBeenCalledTimes(1);
  });

  it('matches symbols whatever Shift did to type them', () => {
    const handler = vi.fn();
    service().add('?', handler);
    press('Shift', { shiftKey: true });
    press('?', { shiftKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('follows sequences within the timeout, and the sequence beats the single key', () => {
    vi.useFakeTimers();
    const inbox = vi.fn();
    const single = vi.fn();
    service().add('g i', inbox);
    service().add('i', single);
    press('g');
    press('i');
    expect(inbox).toHaveBeenCalledTimes(1);
    expect(single).not.toHaveBeenCalled();
    press('g');
    vi.advanceTimersByTime(1500);
    press('i');
    expect(inbox).toHaveBeenCalledTimes(1);
    expect(single).toHaveBeenCalledTimes(1);
  });

  it('stays off in text fields unless allowed', () => {
    const off = vi.fn();
    const on = vi.fn();
    service().add('x', off);
    service().add('mod+s', on, { inInputs: true });
    const fields = ['input', 'textarea', 'select', 'div'].map((tag) => document.createElement(tag));
    fields[3].setAttribute('contenteditable', '');
    for (const field of fields) {
      document.body.append(field);
      press('x', {}, field);
      press('s', { ctrlKey: true }, field);
      field.remove();
    }
    expect(off).not.toHaveBeenCalled();
    expect(on).toHaveBeenCalledTimes(4);
  });

  it('leaves handled events, and Enter on a button, alone', () => {
    const handler = vi.fn();
    service().add('enter', handler);
    const button = document.body.appendChild(document.createElement('button'));
    press('Enter', {}, button);
    const handled = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    handled.preventDefault();
    document.body.dispatchEvent(handled);
    expect(handler).not.toHaveBeenCalled();
    button.remove();
  });

  it('runs scoped shortcuts only while the scope is active, over global ones', () => {
    const global = vi.fn();
    const scoped = vi.fn();
    service().add('e', scoped, { scope: 'Editor' });
    service().add('e', global);
    press('e');
    const leave = service().activate('Editor');
    press('e');
    leave();
    press('e');
    expect(global).toHaveBeenCalledTimes(2);
    expect(scoped).toHaveBeenCalledTimes(1);
  });

  it('removes its listener with the app', () => {
    const handler = vi.fn();
    service().add('x', handler);
    TestBed.resetTestingModule();
    press('x');
    expect(handler).not.toHaveBeenCalled();
  });

  it('adds no listener on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const listen = vi.spyOn(document, 'addEventListener');
    const hotkeys = TestBed.inject(IvHotkeys);
    hotkeys.add('x', () => undefined)();
    expect(listen.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(0);
    expect(hotkeys.mac()).toBe(false);
  });
});

@Component({
  imports: [IV_HOTKEYS_IMPORTS],
  template: `
    <main>
      @if (shown()) {
        <button type="button" ivHotkey="mod+s" hotkeyDescription="Save draft" (click)="saves = saves + 1">Save</button>
      }
      <input aria-label="Search" ivHotkey="/" hotkeyDescription="Search tickets" />
      <iv-hotkey-keys combo="mod+k" />
      <iv-hotkey-keys combo="g i" />
      <iv-hotkeys-dialog />
    </main>
  `,
})
class Host {
  readonly shown = signal(true);
  saves = 0;
}

describe('hotkeys parts', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('clicks or focuses its element, and unregisters with it', async () => {
    const { fixture, el } = await render();
    expect(el.querySelector('button')!.getAttribute('aria-keyshortcuts')).toBe('Control+S');
    press('s', { ctrlKey: true });
    expect(fixture.componentInstance.saves).toBe(1);
    expect(press('/').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(el.querySelector('input'));
    fixture.componentInstance.shown.set(false);
    await fixture.whenStable();
    expect(press('s', { ctrlKey: true }).defaultPrevented).toBe(false);
  });

  it('shows the keys for this platform', async () => {
    const { el } = await render();
    const [chord, sequence] = el.querySelectorAll('iv-hotkey-keys');
    expect([...chord.querySelectorAll('kbd[data-slot="kbd"]')].map((k) => k.textContent!.trim())).toEqual(['Ctrl', 'K']);
    expect(sequence.textContent).toContain('then');
    await expect(el).toHaveNoViolations();
  });

  it('shows Mac keys after render', async () => {
    asMac();
    const fixture = TestBed.createComponent(IvHotkeyKeys);
    fixture.componentRef.setInput('combo', 'mod+shift+k');
    await fixture.whenStable();
    const keys = [...fixture.nativeElement.querySelectorAll('kbd[data-slot="kbd"]')] as HTMLElement[];
    expect(keys.map((k) => k.querySelector('[aria-hidden]')?.textContent ?? k.textContent!.trim())).toEqual(['⇧', '⌘', 'K']);
    expect(keys[1].textContent).toContain('Command');
  });

  it('opens a dialog listing described shortcuts with ?', async () => {
    const { fixture } = await render();
    TestBed.inject(IvHotkeys).add('z', () => undefined); // no description: not listed
    press('?', { shiftKey: true });
    press('?', { shiftKey: true }); // does not open twice
    await fixture.whenStable();
    const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
    expect(dialogs).toHaveLength(1);
    expect(dialogs[0].textContent).toContain('Keyboard shortcuts');
    expect(dialogs[0].textContent).toContain('Save draft');
    expect(dialogs[0].textContent).toContain('Search tickets');
    expect(dialogs[0].querySelectorAll('dt')).toHaveLength(3); // the two above and "?" itself
    await expect(dialogs[0]).toHaveNoViolations();
  });

  it('a button behind a modal dialog does not fire', async () => {
    const { fixture } = await render();
    fixture.debugElement.query(By.directive(IvHotkeysDialog)).componentInstance.show();
    await fixture.whenStable();
    press('s', { ctrlKey: true }, document.querySelector('[role="dialog"] button')!);
    expect(fixture.componentInstance.saves).toBe(0);
  });
});
