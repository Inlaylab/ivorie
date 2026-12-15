import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';

import { IvTree, IvTreeNode } from './tree';

const NODES: IvTreeNode<string>[] = [
  {
    value: 'src',
    label: 'Source',
    children: [
      { value: 'app', label: 'App' },
      { value: 'main', label: 'Main' },
    ],
  },
  { value: 'remote', label: 'Remote', hasChildren: true },
  { value: 'secrets', label: 'Secrets', disabled: true },
  { value: 'readme', label: 'Readme', icon: 'info' },
];

@Component({
  imports: [IvTree],
  template: `<iv-tree
    aria-label="Files"
    [nodes]="nodes()"
    [multi]="multi()"
    [(value)]="value"
    [(expanded)]="expanded"
    (loadChildren)="loads.push($event.value)"
  />`,
})
class Host {
  readonly nodes = signal(NODES);
  readonly multi = signal(false);
  readonly value = signal<string[]>([]);
  readonly expanded = signal<string[]>([]);
  readonly loads: string[] = [];
}

async function mount<T>(type: new () => T, setup?: (host: T) => void) {
  const fixture = TestBed.createComponent(type);
  setup?.(fixture.componentInstance);
  document.body.appendChild(fixture.nativeElement);
  const root = fixture.nativeElement as HTMLElement;
  // Aria draws an open branch in a render effect, so a change needs more than one pass.
  const settle = async () => {
    for (let i = 0; i < 3; i++) await fixture.whenStable();
  };
  await settle();
  const item = (label: string) =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]')).find(
      (el) => el.querySelector('[data-slot="tree-row"]')!.textContent!.trim() === label,
    )!;
  const row = (label: string) => item(label).querySelector<HTMLElement>('[data-slot="tree-row"]')!;
  const press = async (key: string) => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await settle();
  };
  const click = async (el: HTMLElement) => {
    el.click();
    await settle();
  };
  return { fixture, host: fixture.componentInstance, root, item, row, press, click, settle };
}

describe('IvTree', () => {
  it('draws a named tree', async () => {
    const { root, item } = await mount(Host);
    const tree = root.querySelector('[role="tree"]')!;
    expect(tree.getAttribute('aria-label')).toBe('Files');
    expect(root.querySelector('iv-tree')!.hasAttribute('aria-label')).toBe(false);
    expect(item('Source').getAttribute('aria-expanded')).toBe('false');
    expect(item('Source').getAttribute('aria-selected')).toBe('false');
    expect(item('Readme').hasAttribute('aria-expanded')).toBe(false);
    expect(item('Readme').querySelector('svg[data-icon="info"]')).not.toBeNull();
    expect(item('App')).toBeUndefined();
    await expect(root).toHaveNoViolations();
    root.remove();
  });

  it('opens with the arrows, selects one value and finds an item by typing', async () => {
    const { root, host, item, press } = await mount(Host);
    item('Source').focus();
    await press('ArrowRight');
    expect(host.expanded()).toEqual(['src']);
    expect(item('App')).toBeDefined();
    await press('ArrowRight');
    expect(document.activeElement).toBe(item('App'));
    await press('Enter');
    expect(host.value()).toEqual(['app']);
    expect(item('App').getAttribute('aria-selected')).toBe('true');
    await press('ArrowDown');
    await press(' ');
    expect(host.value()).toEqual(['main']);
    await press('r');
    expect(document.activeElement).toBe(item('Remote'));
    await expect(root).toHaveNoViolations();
    root.remove();
  });

  it('follows the expanded model', async () => {
    const { root, host, item, settle } = await mount(Host, (h) => h.expanded.set(['src']));
    expect(item('App')).toBeDefined();
    host.expanded.set([]);
    await settle();
    expect(item('App')).toBeUndefined();
    root.remove();
  });

  it('selects many, and the chevron opens a branch without selecting it', async () => {
    const { root, host, item, row, click } = await mount(Host, (h) => h.multi.set(true));
    await click(row('Readme'));
    await click(item('Source').querySelector<HTMLElement>('[data-slot="tree-toggle"]')!);
    expect(host.expanded()).toEqual(['src']);
    expect(host.value()).toEqual(['readme']);
    await click(row('App'));
    expect(host.value()).toEqual(['readme', 'app']);
    await click(row('Secrets'));
    expect(host.value()).toEqual(['readme', 'app']);
    expect(item('Secrets').getAttribute('aria-disabled')).toBe('true');
    root.remove();
  });

  it('asks for lazy children, shows loading, then the children', async () => {
    const { root, host, item, press, settle } = await mount(Host);
    item('Remote').focus();
    await press('ArrowRight');
    expect(host.loads).toEqual(['remote']);
    expect(item('Remote').getAttribute('aria-busy')).toBe('true');
    expect(item('Remote').querySelector('svg[data-icon="loader-circle"]')).not.toBeNull();
    await expect(root).toHaveNoViolations();
    // New data that still has no children does not ask again.
    host.nodes.set(NODES.map((n) => ({ ...n })));
    await settle();
    expect(host.loads).toEqual(['remote']);
    host.nodes.set(NODES.map((n) => (n.value === 'remote' ? { ...n, children: [{ value: 'log', label: 'Log' }] } : n)));
    await settle();
    expect(item('Log')).toBeDefined();
    expect(item('Remote').hasAttribute('aria-busy')).toBe(false);
    root.remove();
  });

  it('asks again when a branch that did not load is opened again', async () => {
    const { root, host, item, press } = await mount(Host);
    item('Remote').focus();
    await press('ArrowRight');
    await press('ArrowLeft');
    await press('ArrowRight');
    expect(host.loads).toEqual(['remote', 'remote']);
    root.remove();
  });
});

@Component({
  imports: [IvTree, FormField],
  template: `<iv-tree aria-label="Files" [nodes]="nodes" [formField]="f.picked" />`,
})
class FormHost {
  readonly nodes = NODES;
  readonly model = signal({ picked: ['readme'] });
  readonly off = signal(false);
  readonly f = form(this.model, (p) => disabled(p.picked, { when: () => this.off() }));
}

describe('IvTree with signal forms', () => {
  it('model to view, view to model, touched and disabled', async () => {
    const { root, host, item, row, click, settle } = await mount(FormHost);
    expect(item('Readme').getAttribute('aria-selected')).toBe('true');
    item('Readme').focus();
    await click(row('Source'));
    expect(host.model().picked).toEqual(['src']);
    item('Source').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(host.f.picked().touched()).toBe(true);
    host.off.set(true);
    await settle();
    expect(root.querySelector('[role="tree"]')!.getAttribute('aria-disabled')).toBe('true');
    root.remove();
  });
});
