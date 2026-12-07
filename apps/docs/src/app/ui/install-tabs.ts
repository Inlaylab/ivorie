import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';
import { Command } from './command';
import { IVORIE } from '../../generated/cli';

/** How to get a component: copy it with the CLI, or import it from the npm package. */
@Component({
  selector: 'docs-install',
  imports: [IV_TABS_IMPORTS, Command],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'not-prose my-6 block' },
  template: `
    <h2 class="text-foreground mb-3 text-lg font-semibold tracking-[-0.015em]">Installation</h2>
    <iv-tabs defaultValue="cli">
      <iv-tabs-list variant="line">
        <iv-tabs-trigger value="cli">CLI</iv-tabs-trigger>
        <iv-tabs-trigger value="npm">npm</iv-tabs-trigger>
      </iv-tabs-list>
      <iv-tabs-content value="cli">
        <docs-command [command]="cli()" label="Copy command" />
      </iv-tabs-content>
      <iv-tabs-content value="npm">
        <docs-command [command]="importLine()" [prompt]="false" label="Copy import line" />
      </iv-tabs-content>
    </iv-tabs>
  `,
})
export class InstallTabs {
  readonly slug = input.required<string>();
  readonly entry = input.required<string>();
  protected readonly cli = computed(() => `${IVORIE} add ${this.slug()}`);
  protected readonly importLine = computed(() => `import { … } from '${this.entry()}'`);
}
