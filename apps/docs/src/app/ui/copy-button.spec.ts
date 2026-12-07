import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from './copy-button';

class FakeClipboardItem {
  constructor(readonly items: Record<string, Promise<Blob>>) {}
}

function setup(text: string | (() => Promise<string>), label?: string, showLabel = false) {
  // Like a browser, write() waits for each item's data and rejects when it fails.
  const clipboard = {
    writeText: vi.fn(async () => {}),
    write: vi.fn(async (items: FakeClipboardItem[]) => {
      for (const item of items) await Promise.all(Object.values(item.items));
    }),
  };
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
  vi.stubGlobal('ClipboardItem', FakeClipboardItem);
  const fixture = TestBed.createComponent(CopyButton);
  fixture.componentRef.setInput('text', text);
  if (label) fixture.componentRef.setInput('label', label);
  fixture.componentRef.setInput('showLabel', showLabel);
  fixture.detectChanges();
  return { fixture, clipboard, button: fixture.nativeElement.querySelector('button') as HTMLButtonElement };
}

describe('CopyButton', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('copies a string as plain text', async () => {
    const { button, clipboard, fixture } = setup('npx ivorie add tabs');
    button.click();
    await fixture.whenStable();
    expect(clipboard.writeText).toHaveBeenCalledWith('npx ivorie add tabs');
    expect(button.getAttribute('aria-label')).toBe('Copied');
  });

  it('copies a loaded text through one ClipboardItem, so the click still counts as the gesture', async () => {
    const { button, clipboard, fixture } = setup(async () => '# Tabs\n', 'Copy page as Markdown');
    button.click();
    await fixture.whenStable();
    const [[item]] = clipboard.write.mock.calls[0];
    expect(await (await item.items['text/plain']).text()).toBe('# Tabs\n');
    expect(clipboard.writeText).not.toHaveBeenCalled();
  });

  it('shows its label as text when asked, keeping the label as the name', () => {
    const { button } = setup('x', 'Copy page', true);
    expect(button.textContent?.trim()).toBe('Copy page');
    expect(button.getAttribute('aria-label')).toBeNull();
  });

  it('stays quiet when the copy fails', async () => {
    const { button, fixture } = setup(async () => {
      throw new Error('offline');
    });
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-label')).toBe('Copy code');
  });
});
