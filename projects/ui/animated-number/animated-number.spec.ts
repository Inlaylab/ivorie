import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fakeBrowser } from '@inlaylab/ivorie/testing';
import { IvAnimatedNumber } from './animated-number';

const USD: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };

@Component({
  imports: [IvAnimatedNumber],
  template: `<p>Revenue <iv-animated-number [value]="value()" [from]="from" [format]="format" duration="100" /></p>`,
})
class Host {
  readonly value = signal(1200);
  from: number | undefined;
  format = USD;
}

describe('IvAnimatedNumber', () => {
  let page: ReturnType<typeof fakeBrowser>;
  beforeEach(() => (page = fakeBrowser(document)));
  afterEach(() => page.restore());

  async function render(from?: number) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.from = from;
    await fixture.whenStable();
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('iv-animated-number') as HTMLElement;
    const shown = () => el.querySelector('[aria-hidden="true"]')!.textContent;
    const read = () => el.querySelector('.sr-only')!.textContent;
    return { fixture, shown, read };
  }

  it('shows the value, formatted, and is read as the final number', async () => {
    const { shown, read, fixture } = await render();
    expect(shown()).toBe('$1,200');
    expect(read()).toBe('$1,200');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });

  it('counts from the old value to the new one', async () => {
    const { shown, read, fixture } = await render();
    fixture.componentInstance.value.set(2200);
    await fixture.whenStable();
    expect(read()).toBe('$2,200');
    expect(shown()).toBe('$1,200');
    page.step(1000);
    page.step(1050);
    await fixture.whenStable();
    const half = Number(shown()!.replace(/\D/g, ''));
    expect(half).toBeGreaterThan(1200);
    expect(half).toBeLessThan(2200);
    page.step(1200);
    await fixture.whenStable();
    expect(shown()).toBe('$2,200');
    expect(page.queued()).toBe(0);
  });

  it('under reduced motion it jumps', async () => {
    page.state.reduced = true;
    const { shown, fixture } = await render();
    fixture.componentInstance.value.set(2200);
    await fixture.whenStable();
    await fixture.whenStable();
    expect(shown()).toBe('$2,200');
    expect(page.queued()).toBe(0);
  });

  it('with `from`, counts up once when it comes into view', async () => {
    const { shown, fixture } = await render(0);
    page.see(false);
    await fixture.whenStable();
    expect(shown()).toBe('$0');
    page.see(true);
    page.step(1000);
    page.step(1200);
    await fixture.whenStable();
    expect(shown()).toBe('$1,200');
  });

  it('with `from`, a number already on screen does not jump back', async () => {
    const { shown, fixture } = await render(0);
    page.see(true);
    await fixture.whenStable();
    expect(shown()).toBe('$1,200');
    expect(page.queued()).toBe(0);
  });

  describe('animation roll', () => {
    @Component({
      imports: [IvAnimatedNumber],
      template: `<iv-animated-number [value]="value()" [format]="format" animation="roll" duration="300" />`,
    })
    class RollHost {
      readonly value = signal(1205);
      format = USD;
    }

    async function roll() {
      const fixture = TestBed.createComponent(RollHost);
      await fixture.whenStable();
      await fixture.whenStable();
      const el = fixture.nativeElement.querySelector('iv-animated-number') as HTMLElement;
      // Per digit column, the digit it shows, read from its slide (one tenth of the column per digit).
      const digits = () =>
        [...el.querySelectorAll<HTMLElement>('[data-slot="animated-number-digit"]')].map((c) => Number(/-(\d+)0%/.exec(c.style.translate)?.[1] ?? 0));
      return { fixture, el, digits };
    }

    it('shows each digit as a column slid to its value, with the rest of the format as text', async () => {
      const { el, digits, fixture } = await roll();
      expect(digits()).toEqual([1, 2, 0, 5]);
      expect(el.querySelector('[aria-hidden="true"]')!.textContent!.replace(/[0-9\s]/g, '')).toBe('$,');
      expect(el.querySelector('.sr-only')!.textContent).toBe('$1,205');
      expect(el.querySelector<HTMLElement>('[data-slot="animated-number-digit"]')!.style.transitionDuration).toBe('300ms');
      await expect(fixture.nativeElement).toHaveNoViolations();
    });

    it('rolls the digits of other numbering systems, shown in their own glyphs', async () => {
      TestBed.overrideComponent(RollHost, { set: { template: `<iv-animated-number [value]="value()" [format]="{ numberingSystem: 'arab' }" animation="roll" />` } })
      const { el, digits } = await roll()
      expect(digits()).toEqual([1, 2, 0, 5])
      const column = el.querySelector('[data-slot="animated-number-digit"]')!
      expect(column.textContent!.replace(/\s/g, '')).toBe('٠١٢٣٤٥٦٧٨٩')
    })

    it('slides the columns to a new value with CSS, no frames', async () => {
      const { fixture, digits } = await roll();
      fixture.componentInstance.value.set(1290);
      await fixture.whenStable();
      await fixture.whenStable();
      expect(digits()).toEqual([1, 2, 9, 0]);
      expect(page.queued()).toBe(0);
    });

    it('keeps the columns of the low digits when the number grows a digit', async () => {
      const { fixture, el } = await roll();
      const ones = [...el.querySelectorAll('[data-slot="animated-number-digit"]')].at(-1);
      expect(ones).toBeDefined();
      fixture.componentInstance.value.set(31205);
      await fixture.whenStable();
      await fixture.whenStable();
      expect([...el.querySelectorAll('[data-slot="animated-number-digit"]')].at(-1)).toBe(ones);
    });
  });
});
