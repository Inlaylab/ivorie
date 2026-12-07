import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { Command } from './command';

const LONG = 'npx ivorie@1.8 add a-very-long-block-name-that-overflows';

@Component({
  imports: [Command],
  template: `<div style="width: 200px"><docs-command [command]="command" [prompt]="prompt" /></div>`,
})
class Host {
  command = LONG;
  prompt = true;
}

async function render(prompt = true) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.prompt = prompt;
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Command', () => {
  it('truncates a long command and copies all of it', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const el = await render();
    expect(el.querySelector('[data-slot=command-text]')!.className).toContain('truncate');
    (el.querySelector('button') as HTMLButtonElement).click();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith(LONG);
  });

  it('shows a $ prompt that is not selected with the text, and none when prompt is off', async () => {
    const el = await render();
    expect(el.querySelector('[data-slot=command-prompt]')!.className).toContain('select-none');
    TestBed.resetTestingModule();
    const off = await render(false);
    expect(off.querySelector('[data-slot=command-prompt]')).toBeNull();
  });

  it('names its copy button after the command', async () => {
    const el = await render();
    expect(el.querySelector('button')!.getAttribute('aria-label')).toBe(`Copy ${LONG}`);
  });

  it('has no axe violations', async () => {
    const el = await render();
    await expect(el).toHaveNoViolations();
  });
});
