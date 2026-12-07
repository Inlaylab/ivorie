import { TestBed } from '@angular/core/testing';
import { IV_CONFIG } from '@inlaylab/ivorie/core';
import { IvToastService } from '@inlaylab/ivorie/toast';
import { AppModule } from './app.module';
import { App } from './app';

// One root data-slot per entry (core is checked through IV_CONFIG).
const SLOTS = [
  'accordion',
  'alert',
  'alert-dialog-trigger',
  'aspect-ratio',
  'attachment',
  'avatar',
  'badge',
  'bar-list',
  'breadcrumb',
  'bubble',
  'button',
  'button-group',
  'calendar',
  'card',
  'carousel',
  'chart',
  'checkbox',
  'code-block',
  'collapsible',
  'combobox',
  'command',
  'context-meter',
  'color-picker',
  'date-picker',
  'editable',
  'file-upload',
  'number-field',
  'password-input',
  'rating',
  'stepper',
  'tags-input',
  'time-field',
  'context-menu',
  'data-table-pagination',
  'delta',
  'dialog-trigger',
  'drawer-trigger',
  'dropdown-menu',
  'empty',
  'field',
  'gauge',
  'hover-card',
  'input',
  'input-otp',
  'item',
  'kbd',
  'marker',
  'menubar',
  'message',
  'message-scroller',
  'meter',
  'model-picker',
  'native-select',
  'navigation-menu',
  'pagination',
  'plan',
  'popover',
  'progress',
  'prompt-input',
  'questionnaire',
  'radio-group',
  'reasoning',
  'relative-time',
  'resizable-panel-group',
  'response',
  'scroll-area',
  'select',
  'select-picker',
  'separator',
  'sheet-trigger',
  'shimmer',
  'sidebar',
  'skeleton',
  'slider',
  'sources',
  'sparkline',
  'spinner',
  'stat',
  'suggestions',
  'switch',
  'table',
  'tabs',
  'theme-switcher',
  'toast',
  'toggle',
  'toggle-group',
  'tool',
  'tooltip',
  'trace',
  'tracker',
];

describe('module-smoke App', () => {
  it('renders every entry from one NgModule', async () => {
    const error = vi.spyOn(console, 'error');
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    TestBed.inject(IvToastService).show('Saved', 'success');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const missing = SLOTS.filter((s) => !el.querySelector(`[data-slot="${s}"]`));
    expect(missing).toEqual([]);
    expect(TestBed.inject(IV_CONFIG).tooltipDelay).toBe(300);
    expect(error).not.toHaveBeenCalled();
  });
});
