import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser, fakeWebGl } from '@inlaylab/ivorie/testing';
import { IvBackground } from './background';
import { backgroundShader, type IvBackgroundVariant } from './drawings';

@Component({
  imports: [IvBackground],
  template: '<iv-background class="p-8" [variant]="variant()"><button type="button">Send</button></iv-background>',
})
class Host {
  readonly variant = signal<IvBackgroundVariant>('dots');
}

describe('IvBackground', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => {
    vi.restoreAllMocks();
    page.restore();
  });

  async function render(gl: unknown) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) => (type === 'webgl' ? gl : null)) as never);
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-background') as HTMLElement;
    const pause = () => el.querySelector<HTMLButtonElement>('[data-slot="background-pause"]');
    return { fixture, el, pause };
  }

  const show = () => {
    page.resize();
    page.see(true);
  };

  it('without WebGL it stays still, with no pause button', async () => {
    const { el, pause, fixture } = await render(null);
    expect(el.dataset['slot']).toBe('background');
    expect(el.hasAttribute('data-live')).toBe(false);
    expect(pause()).toBeNull();
    expect(el.querySelector('canvas')!.getAttribute('aria-hidden')).toBe('true');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('drifts until paused', async () => {
    const { gl, uniforms } = fakeWebGl();
    const { pause, fixture } = await render(gl);
    show();
    page.step(1000);
    page.step(1020);
    page.step(1040);
    const moved = uniforms['u_time'][0];
    expect(moved).toBeGreaterThan(20);
    expect(page.queued()).toBe(1);
    expect(pause()!.getAttribute('aria-label')).toBe('Pause animation');

    pause()!.click();
    await fixture.whenStable();
    page.step(1060);
    expect(pause()!.getAttribute('aria-pressed')).toBe('true');
    expect(page.queued()).toBe(0);
    expect(uniforms['u_time'][0]).toBe(moved);

    // A click also queues Angular's own render frame, so look at what the shader got.
    pause()!.click();
    page.step(1080);
    page.step(1100);
    expect(uniforms['u_time'][0]).toBeGreaterThan(moved);
  });

  it('under reduced motion it draws one still frame', async () => {
    page.state.reduced = true;
    const { pause } = await render(fakeWebGl().gl);
    show();
    page.step(1000);
    expect(page.queued()).toBe(0);
    expect(pause()).toBeNull();
  });

  it('frees the context when removed', async () => {
    const { gl, calls } = fakeWebGl();
    const { fixture } = await render(gl);
    fixture.destroy();
    expect(calls).toContain('loseContext');
  });

  it('another variant frees the old context and draws on a new canvas', async () => {
    const { gl, calls } = fakeWebGl();
    const { el, fixture } = await render(gl);
    const first = el.querySelector('canvas');
    fixture.componentInstance.variant.set('water');
    await fixture.whenStable();
    await fixture.whenStable();
    expect(calls.filter((c) => c === 'loseContext').length).toBe(1);
    expect(el.querySelectorAll('canvas').length).toBe(1);
    expect(el.querySelector('canvas')).not.toBe(first);
    expect(el.dataset['variant']).toBe('water');
    expect(el.hasAttribute('data-live')).toBe(true);
  });

  it('every variant has its own drawing', () => {
    const all: IvBackgroundVariant[] = ['water', 'curves', 'halftone', 'dots', 'pixels', 'tiles', 'horizon', 'points'];
    const shaders = all.map(backgroundShader);
    expect(new Set(shaders).size).toBe(all.length);
    for (const s of shaders) expect(s).toContain('vec4 draw(vec2 p, vec2 s)');
  });
});
