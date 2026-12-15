import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvButton } from '@inlaylab/ivorie/button';

import { IV_TOOLBAR_IMPORTS } from './toolbar';

@Component({
  imports: [IV_TOOLBAR_IMPORTS, IvButton],
  template: `
    <div ivToolbar aria-label="Formatting" [orientation]="orientation()" [softDisabled]="soft()">
      <button ivButton variant="ghost" ivToolbarButton id="bold" (click)="clicks.push('bold')">Bold</button>
      <button ivButton variant="ghost" ivToolbarButton disabled (click)="clicks.push('italic')">Italic</button>
      <div ivToolbarSeparator></div>
      <div ivToolbarGroup aria-label="Alignment">
        <button type="button" ivToolbarButton>Left</button>
        <button type="button" ivToolbarButton>Right</button>
      </div>
    </div>
  `,
})
class Host {
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly soft = signal(true);
  readonly clicks: string[] = [];
}

describe('IvToolbar', () => {
  async function render(setup?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    setup?.(fixture.componentInstance);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const toolbar = root.querySelector<HTMLElement>('[data-slot="toolbar"]')!;
    const buttons = Array.from(root.querySelectorAll('button'));
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await fixture.whenStable();
    };
    const focused = () => document.activeElement!.textContent!.trim();
    return { fixture, root, toolbar, buttons, press, focused };
  }

  it('is a toolbar with one tab stop, a named group and a separator', async () => {
    const { root, toolbar, buttons } = await render();
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal');
    expect(buttons.map((b) => b.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
    expect(buttons[0].id).toBe('bold');
    expect(root.querySelector('[data-slot="toolbar-group"]')!.getAttribute('role')).toBe('group');
    const separator = root.querySelector('[data-slot="toolbar-separator"]')!;
    expect(separator.getAttribute('role')).toBe('separator');
    expect(separator.getAttribute('aria-orientation')).toBe('vertical');
    await expect(root).toHaveNoViolations();
    root.remove();
  });

  it('moves focus with the arrows, wraps, and does not activate a disabled item', async () => {
    const { fixture, root, buttons, press, focused } = await render();
    buttons[0].focus();
    await press('ArrowRight');
    expect(focused()).toBe('Italic');
    expect(buttons[1].getAttribute('aria-disabled')).toBe('true');
    buttons[1].click();
    buttons[0].click();
    expect(fixture.componentInstance.clicks).toEqual(['bold']);
    await press('End');
    expect(focused()).toBe('Right');
    await press('ArrowRight');
    expect(focused()).toBe('Bold');
    root.remove();
  });

  it('uses up and down when vertical, and skips disabled items without softDisabled', async () => {
    const { root, toolbar, buttons, press, focused } = await render((host) => {
      host.orientation.set('vertical');
      host.soft.set(false);
    });
    expect(toolbar.getAttribute('aria-orientation')).toBe('vertical');
    expect(root.querySelector('[data-slot="toolbar-separator"]')!.getAttribute('aria-orientation')).toBe('horizontal');
    expect(buttons[1].disabled).toBe(true);
    buttons[0].focus();
    await press('ArrowDown');
    expect(focused()).toBe('Left');
    root.remove();
  });
});
