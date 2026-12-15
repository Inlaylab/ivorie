import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { IvTour, IvTourStep } from './tour';

@Component({
  imports: [IvTour],
  template: `
    <button type="button" id="start" (click)="open.set(true)">Start</button>
    <button type="button" id="search">Search</button>
    <button type="button" id="share">Share</button>
    <iv-tour [steps]="steps" [(open)]="open" [(step)]="index" />
  `,
})
class Host {
  readonly open = signal(false);
  readonly index = signal(0);
  readonly steps: IvTourStep[] = [
    { target: '#search', title: 'Search', description: 'Find a project.' },
    { target: '#share', title: 'Share', description: 'Invite your team.', side: 'right' },
    { target: '#nowhere', title: 'Ready', description: 'That is all.' },
  ];
}

describe('IvTour', () => {
  const scrolled = vi.fn();
  beforeEach(() => {
    document.body.innerHTML = '';
    Element.prototype.scrollIntoView = scrolled;
    scrolled.mockClear();
  });

  async function render() {
    const fixture = TestBed.createComponent(Host);
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    await fixture.whenStable();
    const q = (s: string) => root.querySelector<HTMLElement>(s)!;
    const dialog = () => document.querySelector<HTMLElement>('[data-slot="tour-step"]');
    const button = (name: string) =>
      [...dialog()!.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent!.trim()) === name);
    const press = async (name: string) => {
      button(name)!.click();
      await fixture.whenStable();
    };
    const start = async () => {
      q('#start').focus();
      q('#start').click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, q, dialog, button, press, start };
  }

  it('shows a labelled non-modal dialog at the target, highlights it and takes focus', async () => {
    const { dialog, button, q, start } = await render();
    expect(dialog()).toBeNull();
    await start();
    const box = dialog()!;
    expect(box.getAttribute('role')).toBe('dialog');
    expect(box.getAttribute('aria-modal')).toBeNull();
    expect(document.getElementById(box.getAttribute('aria-labelledby')!)!.textContent!.trim()).toBe('Search');
    expect(document.getElementById(box.getAttribute('aria-describedby')!)!.textContent!.trim()).toBe('Find a project.');
    expect(box.textContent).toContain('1 of 3');
    expect(button('Back')).toBeUndefined();
    expect(q('#search').hasAttribute('data-tour-target')).toBe(true);
    expect(scrolled).toHaveBeenCalled();
    expect(document.activeElement).toBe(box);
    await expect(box).toHaveNoViolations();
  });

  it('moves with Next and Back, centers a missing target and ends with Done', async () => {
    const { host, dialog, press, q, start } = await render();
    await start();
    await press('Next');
    expect(host.index()).toBe(1);
    expect(q('#search').hasAttribute('data-tour-target')).toBe(false);
    expect(q('#share').hasAttribute('data-tour-target')).toBe(true);
    expect(document.activeElement).toBe(dialog());
    await press('Back');
    expect(host.index()).toBe(0);
    await press('Next');
    await press('Next');
    expect(dialog()!.textContent).toContain('3 of 3');
    expect(dialog()!.closest('.cdk-global-overlay-wrapper')).not.toBeNull();
    expect(document.querySelector('[data-tour-target]')).toBeNull();
    await press('Done');
    expect(host.open()).toBe(false);
    expect(host.index()).toBe(0);
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(q('#start'));
  });

  it('Escape and Close end the tour, clear the highlight and give focus back', async () => {
    const { fixture, host, dialog, press, q, start } = await render();
    await start();
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(document.querySelector('[data-tour-target]')).toBeNull();
    expect(document.activeElement).toBe(q('#start'));
    await start();
    await press('Close tour');
    expect(dialog()).toBeNull();
  });

  it('leaves nothing behind when destroyed while open', async () => {
    const { fixture, dialog, start } = await render();
    await start();
    fixture.destroy();
    expect(dialog()).toBeNull();
    expect(document.querySelector('[data-tour-target]')).toBeNull();
  });
});
