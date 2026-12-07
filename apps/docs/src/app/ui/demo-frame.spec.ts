import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DemoFrame } from './demo-frame';

@Component({ selector: 'demo-blank', template: '<button type="button">Button</button>' })
class Blank {}

const source = (lines: number) => {
  const raw = Array.from({ length: lines }, (_, i) => `line ${i + 1}`).join('\n');
  return { raw, code: `<pre class="shiki"><code>${raw}</code></pre>` };
};

async function render(lines: number) {
  const fixture = TestBed.createComponent(DemoFrame);
  fixture.componentRef.setInput('demo', Blank);
  fixture.componentRef.setInput('source', source(lines));
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('DemoFrame', () => {
  it('sizes the preview to its demo, at least 14rem, not a fixed 320px', async () => {
    const el = await render(3);
    const preview = el.querySelector('.docs-preview')!;
    expect(preview.className).toContain('min-h-56');
    expect(preview.className).not.toContain('min-h-[320px]');
  });

  it('shows 14 lines of code before Expand', async () => {
    expect((await render(14)).querySelector('button[aria-controls]')).toBeNull();
    TestBed.resetTestingModule();
    expect((await render(15)).querySelector('button[aria-controls]')!.textContent).toContain('Expand');
  });
});
