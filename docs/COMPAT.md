# Version support

Ivorie targets the latest versions. Checked 2026-12-24.

| Package | Latest | What Ivorie takes |
|---|---|---|
| `@angular/core`, `common`, `forms`, `cdk` | 22.3 | `>=22.0.0 <23.0.0` |
| `@angular/aria` (optional peer, for `tree` and `toolbar`) | 22.3 | `>=22.0.0 <23.0.0`. Each aria release needs the same `cdk` release |
| `tailwindcss` | 4.3.5 | `^4.0.0` |
| `tw-animate-css` | 1.5.0 | `^1.0.0` |
| `tailwind-merge` (dep) | 3.7.3 | `^3.7.0` |
| Node | 24 (dev) | `^22.22.3` or `^24.15.0` (Angular 22 needs it) |
| TypeScript | 7.1 | `>=6.0 <6.1` (Angular 22 needs it) |

The library has no icon peer: components draw icons with `IvIcon`. The docs app and the blocks use `@ng-icons`.

## Minimum versions

Angular 22 is the minimum. The build, the tests and the CLI run only on 22. Support for older versions was parked on 2026-11-06 (see [DECISIONS.md](DECISIONS.md)). If it comes back, the estimate is 2 to 3 days for Angular 21, or 3 to 5 days for 20 and up.

## New Angular major (23 is due about June 2027; majors are yearly since 22)

Support for 23 is 3.0.0. It starts when 23 is out and the repo has 50 GitHub stars: see the [ROADMAP](../ROADMAP.md#300).

1. The `angular-next` CI job runs on `@angular/core@next` every Monday and by hand, not on PRs. It may fail. It is there to warn early.
2. When the work starts: `ng update` the workspace, `npm run check`, fix.
3. Raise the peer range to the new major and drop the old one. Release a major.

## Code rules (stay working on new versions)

Use only stable, non-deprecated APIs of the latest Angular.
- Yes: `input()`, `model()`, `output()`, `computed()`, `linkedSignal()`, `effect()`, `viewChild()`, `contentChildren()`, `inject()`, `afterNextRender`, `afterEveryRender`, `DestroyRef`, `REQUEST`, `host: {}`, `@if`/`@for`/`@let`.
- No: `@Input`/`@Output`/`@ViewChild` decorators, `*ngIf`/`*ngFor`, `@HostBinding`/`@HostListener`, `@angular/animations`, `ngClass`/`ngStyle`, `NgZone`, private `ɵ` APIs, and experimental APIs until they are stable.
- Zoneless is the default since Angular 21. Every component must work without zone.js.
- Tailwind: v4 syntax only (`@theme`, `@custom-variant`, `@source`, `data-[state=…]:`). Full class names in code (no `'bg-' + color`), so Tailwind finds them.

The `no-deprecated-api` rule in `tools/check.ts` enforces the "No" list.
