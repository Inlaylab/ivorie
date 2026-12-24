<div align="center">

<img src="apps/docs/public/app.svg" alt="Ivorie logo" width="88" height="88">

# Ivorie

**Angular 22 components with [shadcn/ui](https://github.com/shadcn-ui/ui)'s behavior, and themes of their own.**
Install the npm package, or copy the source into your app and own it.

[![npm](https://img.shields.io/npm/v/@inlaylab/ivorie?label=%40inlaylab%2Fivorie&color=2563eb)](https://www.npmjs.com/package/@inlaylab/ivorie)
[![CLI](https://img.shields.io/npm/v/ivorie?label=ivorie%20CLI&color=2563eb)](https://www.npmjs.com/package/ivorie)
[![CI](https://github.com/Inlaylab/ivorie/actions/workflows/ci.yml/badge.svg)](https://github.com/Inlaylab/ivorie/actions/workflows/ci.yml)
[![Angular 22](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)](https://angular.dev)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

[**Docs**](https://ivorie.inlaylab.dev/) · [**Components**](https://ivorie.inlaylab.dev/docs/components) · [**Blocks**](https://ivorie.inlaylab.dev/blocks) · [**Themes**](https://ivorie.inlaylab.dev/playground) · [**Changelog**](CHANGELOG.md)

<a href="https://ivorie.inlaylab.dev/"><img src="apps/docs/public/social.png" alt="The Ivorie home page: its headline above the components, live, with a bar of the eight themes" width="800"></a>

</div>

## Quick start

Start a new app from a template:

```bash
npx ivorie create my-app --template dashboard    # or ai-chat, or landing
```

Or add Ivorie to an Angular 22 app, in one of two ways.

### Option 1: the npm package

```bash
npm i @inlaylab/ivorie @angular/cdk
npm i -D tailwindcss @tailwindcss/postcss tw-animate-css
```

Create `.postcssrc.json`:

```json
{ "plugins": { "@tailwindcss/postcss": {} } }
```

Import the theme in `src/styles.css`. `theme.css` already imports Tailwind.

```css
@import "@inlaylab/ivorie/styles/theme.css";
@import "@inlaylab/ivorie/styles/theme-nacre.css";
```

Add `class="theme-nacre"` to `<body>`, then import what you need:

```ts
import { IvButton } from '@inlaylab/ivorie/button';
```

Every step: [Installation](https://ivorie.inlaylab.dev/docs/installation).

### Option 2: copy the source

```bash
npx ivorie init                 # sets up Tailwind and the Nacre theme
npx ivorie add button dialog    # components land in src/app/ui/
npx ivorie add login-01         # blocks land in src/app/blocks/
```

| | npm package | CLI copy |
|---|---|---|
| Updates | `npm update` | run `add` again |
| Edit the source | no | yes |
| Best for | most apps | design systems, deep changes |

## What's in it

- 125 components and data parts. Each has its own entry point (`@inlaylab/ivorie/button`), so your bundle holds only what you import.
- 104 blocks: dashboards, tables, boards, inboxes, settings, sign-in, AI chat and agent pages, and product site sections. Forms validate and have typed outputs.
- Three app templates: dashboard, AI chat and landing. See the [templates guide](https://ivorie.inlaylab.dev/docs/templates).
- AI chat and agent parts: messages, a prompt field with attachments, a scroller that follows a streaming reply, Markdown replies, reasoning, plans, sources, and tool calls with approval. Use any model: a [guide](https://ivorie.inlaylab.dev/docs/connect-a-model) shows `fetch` and the AI SDK.
- Charts: line, area, bar, pie, radar, radial, scatter, funnel and heatmap. They are SVG, render on the server and work with the keyboard.
- 8 themes of our own: nacre, slate, frame, glass, bento, clay, mono and tint. Change the accent, font, radius, density, contrast and motion on the [Themes page](https://ivorie.inlaylab.dev/playground), then install the result with one command.
- Signals, OnPush, zoneless, and server rendering with no hydration warnings. Works in standalone and NgModule apps.
- Keyboard and ARIA follow [Radix UI](https://github.com/radix-ui/primitives). Every component spec runs axe.

### AI tools

`npx ivorie mcp` is an MCP server. With it, Claude Code, Cursor and other tools can list components, read their docs and add them to your app. `ivorie init` also writes an Ivorie section in `AGENTS.md` and a skill in `.claude/skills/ivorie/`. The docs are plain Markdown in [llms.txt](https://ivorie.inlaylab.dev/llms.txt). Setup: [AI tools](https://ivorie.inlaylab.dev/docs/mcp).

## Requirements

- Angular 22 (`>=22.0.0 <23.0.0`) and `@angular/cdk`
- Tailwind CSS 4 and `tw-animate-css`
- Node 22.22.3+ or 24.15+, TypeScript 6.0

Angular 21 and older are not supported. See [COMPAT](docs/COMPAT.md).

**Angular 23** support is 3.0.0. Work on it starts when Angular 23 is out (about June 2027) and this repo has 50 GitHub stars. If you need it, star the repo. See the [ROADMAP](ROADMAP.md#300).

Coming from 1.x? Run `npx ivorie@2.0 migrate` and read [Migrate to 2.0](https://ivorie.inlaylab.dev/docs/migrate-2).

## Contribute

```bash
npm install
npm start          # docs at http://localhost:4200
npm run check      # every build, test and lint gate
```

Read [CONTRIBUTING](CONTRIBUTING.md) before you open a PR. The [project docs](docs/README.md) cover the architecture, the code rules and the release steps. The [ROADMAP](ROADMAP.md) shows what comes next.

## Support

Ivorie is free and MIT licensed. A star on GitHub helps other Angular developers find it. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/bhavikbhensajaliya).

## License

[MIT](LICENSE). The behavior and the base classes come from [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT). Ivorie is not affiliated with shadcn/ui.
