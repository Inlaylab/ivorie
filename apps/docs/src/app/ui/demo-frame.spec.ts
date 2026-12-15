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
  it('sizes the preview to its demo, at least 8rem: one small part does not float in empty space', async () => {
    const el = await render(3);
    const preview = el.querySelector('.docs-preview')!;
    expect(preview.className).toContain('min-h-32');
    expect(preview.className).not.toMatch(/min-h-(56|\[320px\])/);
  });

  it('sets the preview on the stage canvas, so it has an edge against the page', async () => {
    const el = await render(3);
    const preview = el.querySelector('.docs-preview')!;
    expect(preview.classList).toContain('docs-stage');
    expect(preview.className).toContain('rounded-t-lg');
  });

  it('centers a demo only while it fits: a wider one starts at the left edge and scrolls, not cut on both sides', async () => {
    const cls = (await render(3)).querySelector('.docs-preview')!.className;
    expect(cls).toContain('justify-center-safe');
    expect(cls).toContain('*:justify-items-center-safe');
    expect(cls).not.toMatch(/(^| )(\*:)?justify-(items-)?center( |$)/);
  });

  it('shows 14 lines of code before Expand', async () => {
    expect((await render(14)).querySelector('button[aria-controls]')).toBeNull();
    TestBed.resetTestingModule();
    expect((await render(15)).querySelector('button[aria-controls]')!.textContent).toContain('Expand');
  });
});
