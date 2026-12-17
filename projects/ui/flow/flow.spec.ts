import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvFlow, IvFlowEdge, IvFlowNode } from './flow';

@Component({
  imports: [IvFlow],
  template: `<iv-flow aria-label="Release pipeline" [(nodes)]="nodes" [edges]="edges()" />`,
})
class Host {
  readonly nodes = signal<IvFlowNode[]>([
    { id: 'test', label: 'Test', status: 'running' },
    { id: 'build', label: 'Build', status: 'done', description: 'Compile the app' },
    { id: 'ship', label: 'Ship', x: 600, y: 200 },
  ]);
  readonly edges = signal<IvFlowEdge[]>([
    { from: 'build', to: 'test' },
    { from: 'test', to: 'ship', label: 'if green' },
  ]);
}

@Component({
  imports: [IvFlow],
  template: `<iv-flow [nodes]="nodes"><ng-template let-node><button type="button">Open {{ node.label }}</button></ng-template></iv-flow>`,
})
class CustomHost {
  readonly nodes: IvFlowNode[] = [{ id: 'a', label: 'A' }];
}

describe('IvFlow', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    const canvas = q('[data-slot=flow-canvas]');
    const node = (id: string) => q(`[data-slot=flow-node][data-id=${id}]`);
    const at = (id: string) => [parseFloat(node(id).style.left), parseFloat(node(id).style.top)];
    const view = () => {
      // A zero y may be left out: jsdom writes translate(50px, 0px) as translate(50px).
      const [, x, y = '0', scale] = /translate\((-?[\d.]+)px(?:, (-?[\d.]+)px)?\) scale\((-?[\d.]+)\)/.exec(q('[data-slot=flow-world]').style.transform)!;
      return { x: Number(x), y: Number(y), scale: Number(scale) };
    };
    const fire = async (el: Element, type: string, init: object = {}) => {
      const Type = type.startsWith('key') ? KeyboardEvent : type === 'wheel' ? WheelEvent : type.startsWith('pointer') ? PointerEvent : MouseEvent;
      const event = new Type(type, { bubbles: true, cancelable: true, buttons: 1, ...init });
      el.dispatchEvent(event);
      await fixture.whenStable();
      return event;
    };
    const resize = async (width: number, height: number) => {
      Object.defineProperties(canvas, {
        clientWidth: { configurable: true, value: width },
        clientHeight: { configurable: true, value: height },
      });
      page.resize();
      await fixture.whenStable();
    };
    return { fixture, root, q, canvas, node, at, view, fire, resize };
  }

  it('lays nodes out left to right from the edges and keeps given positions', async () => {
    const { at, fixture, root } = await render();
    expect(at('build')[0]).toBe(0);
    expect(at('test')[0]).toBe(256);
    expect(at('ship')).toEqual([600, 200]);
    expect(root.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('path.cn-flow-edge').length).toBe(2);
    expect(root.querySelector('text')!.textContent).toContain('if green');
    await expect(root).toHaveNoViolations();
  });

  it('survives cycles, self edges and edges to missing nodes', async () => {
    const { at, fixture, root } = await render();
    fixture.componentInstance.edges.update((e) => [...e, { from: 'ship', to: 'build' }, { from: 'ship', to: 'ship' }, { from: 'ship', to: 'gone' }]);
    await fixture.whenStable();
    // The cycle is cut at the edge back to the node that comes first in the data.
    expect([at('test')[0], at('build')[0]]).toEqual([0, 512]);
    expect(root.querySelectorAll('path.cn-flow-edge').length).toBe(3);
  });

  it('puts nodes in flow order and says status and connections', async () => {
    const { root, node } = await render();
    const ids = [...root.querySelectorAll('[data-slot=flow-node]')].map((n) => n.getAttribute('data-id'));
    expect(ids).toEqual(['build', 'test', 'ship']);
    expect(node('build').tabIndex).toBe(0);
    expect(node('build').getAttribute('aria-label')).toBe('Build. Done. Compile the app. Connects to Test.');
    expect(node('test').getAttribute('aria-label')).toBe('Test. Running. Connects to Ship (if green).');
    expect(node('ship').getAttribute('aria-label')).toBe('Ship. No outgoing connections.');
    expect(node('test').textContent).toContain('Running');
    expect(root.querySelectorAll('path.cn-flow-dash').length).toBe(1);
  });

  it('moves the focused node with the arrow keys and announces it', async () => {
    const { fixture, node, at, fire } = await render();
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    await fire(node('ship'), 'keydown', { key: 'ArrowRight' });
    await fire(node('ship'), 'keydown', { key: 'ArrowUp', shiftKey: true });
    expect(at('ship')).toEqual([608, 160]);
    expect(fixture.componentInstance.nodes()[2]).toMatchObject({ x: 608, y: 160 });
    expect(announce).toHaveBeenLastCalledWith('Ship moved to 608, 160.');
  });

  it('drags a node by the pointer, scaled with the zoom, and pans from the background', async () => {
    const { canvas, node, at, view, fire } = await render();
    await fire(canvas, 'keydown', { key: '-' });
    const { scale } = view();
    await fire(node('ship'), 'pointerdown', { clientX: 10, clientY: 10 });
    await fire(canvas, 'pointermove', { clientX: 90, clientY: 50 });
    await fire(canvas, 'pointerup');
    expect(at('ship')).toEqual([Math.round(600 + 80 / scale), Math.round(200 + 40 / scale)]);
    const before = view();
    await fire(canvas, 'pointerdown', { clientX: 0, clientY: 0 });
    await fire(canvas, 'pointermove', { clientX: 30, clientY: -20 });
    await fire(canvas, 'pointerup');
    await fire(canvas, 'pointermove', { clientX: 300, clientY: 300 });
    expect(view().x).toBeCloseTo(before.x + 30);
    expect(view().y).toBeCloseTo(before.y - 20);
  });

  it('pans with arrows and zooms with keys, buttons and ctrl + wheel; a plain wheel is left alone', async () => {
    const { canvas, view, fire, q, fixture } = await render();
    const start = view();
    await fire(canvas, 'keydown', { key: 'ArrowRight' });
    expect(view().x).toBe(start.x - 40);
    await fire(canvas, 'keydown', { key: '+' });
    expect(view().scale).toBeCloseTo(1.2);
    q('button[aria-label="Zoom out"]').click();
    await fixture.whenStable();
    expect(view().scale).toBeCloseTo(1);
    const plain = await fire(canvas, 'wheel', { deltaY: -100 });
    expect(plain.defaultPrevented).toBe(false);
    expect(view().scale).toBeCloseTo(1);
    const zoom = await fire(canvas, 'wheel', { deltaY: -100, ctrlKey: true });
    expect(zoom.defaultPrevented).toBe(true);
    expect(view().scale).toBeGreaterThan(1);
  });

  it('starts fitted in a small canvas, and fit returns there', async () => {
    const { view, fire, canvas, resize, q, fixture } = await render();
    await resize(375, 384);
    const fitted = view();
    // The graph is 792 wide: 375 minus the padding on both sides.
    expect(fitted.scale).toBeCloseTo(327 / 792, 2);
    await fire(canvas, 'keydown', { key: '+' });
    q('[data-slot=flow-fit]').click();
    await fixture.whenStable();
    expect(view()).toEqual(fitted);
  });

  it('pans to a node that gets keyboard focus off screen', async () => {
    const { view, node, fire, canvas, resize } = await render();
    await resize(300, 300);
    for (let i = 0; i < 8; i++) await fire(canvas, 'keydown', { key: '+' });
    await fire(node('ship'), 'focusin');
    const { x, scale } = view();
    expect(600 * scale + x).toBeGreaterThanOrEqual(0);
    expect(600 * scale + x).toBeLessThan(300);
  });

  it('takes a node template and leaves keys inside it alone', async () => {
    const fixture = TestBed.createComponent(CustomHost);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector('[data-slot=flow-node] button')!;
    expect(button.textContent).toBe('Open A');
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    button.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    await expect(root).toHaveNoViolations();
  });
});
