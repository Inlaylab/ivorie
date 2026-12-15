import { TestBed } from '@angular/core/testing';
import type { Type } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { DocsLineLost } from './lost';

const DRAWINGS: [string, Type<unknown>, string][] = [
  ['lost', DocsLineLost, 'A path of nodes with one segment missing'],
];

async function render(type: Type<unknown>) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('line-art', () => {
  it.each(DRAWINGS)('%s renders one labelled svg', async (_, type, label) => {
    const svgs = (await render(type)).querySelectorAll('svg[role="img"]');
    expect(svgs.length).toBe(1);
    expect(svgs[0].getAttribute('aria-label')).toBe(label);
  });

  it.each(DRAWINGS)('%s uses only theme colors', async (_, type) => {
    const el = await render(type);
    const colors = [...el.querySelectorAll('svg, svg *')].flatMap((n) => [n.getAttribute('fill'), n.getAttribute('stroke')]).filter(Boolean);
    expect(colors.filter((c) => /^(#|rgb|oklch|hsl)/.test(c!))).toEqual([]);
  });

  it.each(DRAWINGS)('%s draws with at most two line weights', async (_, type) => {
    const widths = [...(await render(type)).querySelectorAll('[stroke-width]')].map((n) => Number(n.getAttribute('stroke-width')));
    expect(widths.length).toBeGreaterThan(0);
    expect(new Set(widths).size).toBeLessThanOrEqual(2);
  });

  it.each(DRAWINGS)('%s has no axe violations', async (_, type) => {
    await expect(await render(type)).toHaveNoViolations();
  });

});
