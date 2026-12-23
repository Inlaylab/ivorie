import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { IvDeviceFrame } from './device-frame';

@Component({
  imports: [IvDeviceFrame],
  template: `
    <iv-device-frame url="ivorie.dev/docs" class="max-w-xl"><img src="shot.png" alt="Docs page" /></iv-device-frame>
    <iv-device-frame variant="phone"><p>Inbox</p></iv-device-frame>
  `,
})
class Host {}

describe('IvDeviceFrame', () => {
  it('frames the content in a browser window, or another device', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [browser, phone] = fixture.nativeElement.querySelectorAll('iv-device-frame') as NodeListOf<HTMLElement>;
    expect(browser.dataset['variant']).toBe('browser');
    expect(browser.className).toContain('max-w-xl');
    expect(browser.querySelector('[data-slot="device-frame-url"]')!.textContent!.trim()).toBe('ivorie.dev/docs');
    expect(browser.querySelector('[data-slot="device-frame-screen"] img')).not.toBeNull();
    expect(phone.dataset['variant']).toBe('phone');
    expect(phone.querySelector('[data-slot="device-frame-url"]')).toBeNull();
    expect(phone.querySelector('[data-slot="device-frame-screen"]')!.textContent).toContain('Inbox');
    await expect(fixture.nativeElement).toHaveNoViolations();
  });
});
