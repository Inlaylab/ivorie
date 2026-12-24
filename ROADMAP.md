# Roadmap

What comes next for Ivorie. Shipped work is in the [CHANGELOG](CHANGELOG.md).

| Version | What | When |
|---|---|---|
| [2.1.0](#210) | Try Ivorie in one click: StackBlitz demos, a picker for `ivorie add` | Next |
| [2.2.0](#220) | Labels in any language, carousel controls | After 2.1.0 |
| [2.3.0](#230) | Test harnesses, other registries | After 2.2.0 |
| [3.0.0](#300) | Angular 23 | Once Angular 23 is out and the repo has 50 stars |

## Status

The latest release is 2.0.0: app templates, AI and data parts, and eight themes of our own. The [CHANGELOG](CHANGELOG.md) lists all of it. Coming from 1.x? See [Migrate to 2.0](https://ivorie.inlaylab.dev/docs/migrate-2).

Next is 2.1.0. Its tasks need an OK before the build.

The 2.x releases add features and break nothing. They come in this order because new users come first: 3.0.0 needs 50 stars. Each one is an outline until its tasks are written here.

## 2.1.0

Try Ivorie before you install it.

- **StackBlitz:** a button on each docs demo opens it as a running Angular app, with the theme set up.
- **CLI:** `ivorie add` with no names opens a picker for components and blocks.

## 2.2.0

Ivorie in any language.

- **Labels:** one place to set the built-in English labels, such as "Close" and "Next". English stays the default.
- **Docs:** a guide for translation and right-to-left.
- **Carousel:** dots and an API (`select`, `scrollTo`, current index), as shadcn exposes from Embla. Optional autoplay that stops on hover, focus and reduced motion.

## 2.3.0

For teams that build on Ivorie.

- **Testing:** Angular CDK test harnesses, so an app's test can open a select and pick an option without knowing its markup.
- **CLI:** third-party registries.

## 3.0.0

Angular 23 support, and the breaking changes that wait for a major. New features do not wait for it: they ship in 2.x. Work starts when both are true:

- Angular 23 is out. It is due about June 2027.
- [The repo](https://github.com/Inlaylab/ivorie) has 50 or more GitHub stars.

Until 3.0.0 ships, Ivorie needs Angular 22. Its peer range is `<23.0.0`, so an app that moves to Angular 23 has to wait. If you need Angular 23, star the repo.

This is an outline too:

- `ng update` to Angular 23. Raise the peer range to `^23` and drop 22. See [COMPAT](docs/COMPAT.md).
- Replace any API that Angular 23 deprecates. Take the stable versions of the signal forms and `@angular/aria` APIs as they leave preview.
- `ivorie migrate` moves a 2.x app to 3.0, tested on a 2.x fixture app. A "Migrate to 3.0" page shows each change.
- Collect the breaking changes that wait for a major here, so 2.x stays compatible.

## Backlog

Not scheduled. Issues from users decide what moves up.

- **AI tools:** a CLI guide example for apps that do not use Lucide; block docs that mix import bases; the import line for a top-level `path`; chart page names in the MCP tool description; an npm variant of the `AGENTS.md` section; a note when `CLAUDE.md` is a link to `AGENTS.md`; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule.
- **Site:** versioned docs. On a slow first load, the menu's docs nav can arrive late, side nav links reload the page before hydration, and the Themes page toolbar loses its styles for a moment while Angular hydrates (layout shift 0.03). The docs first-load bundle is 1.17 MB against a 1 MB budget warning.
- **Templates:** Lighthouse performance of 95 on mobile. It was 65 to 91 on a busy machine on 2026-12-14, with accessibility at 100. The time goes to Angular starting and hydrating.
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
