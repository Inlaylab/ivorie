# Roadmap

What comes next for Ivorie. Shipped work is in the [CHANGELOG](CHANGELOG.md) and the git history. Updated 2026-12-09. Reasons behind the plan: [PLAN](docs/PLAN.md). Project rules: [CLAUDE.md](CLAUDE.md).

## Status

The latest version on npm is 1.7.0. Version 1.8.0 is finished on the `feat/ai-chat` branch and waits to be merged and published. It holds the chat parts, the agent parts, the AI chat template, and the form controls with their blocks.

### 1.8.0: AI chat, agents and the AI chat template

Tasks 1.8-1 to 1.8-12 built the groundwork and the chat parts; the [CHANGELOG](CHANGELOG.md) lists them. The tasks below came after. The package version was already 1.8.0, so they add no changeset and edit the 1.8.0 CHANGELOG entry by hand. Each component has a spec that runs axe, its look in `parts.css`, a docs page with examples, a demo, a size budget and a place in the NgModule smoke app.

- [x] 1.8-13 `shimmer`: text that shimmers while a model thinks. It stays still under reduced motion.
- [x] 1.8-14 `relative-time`: "3 min ago" with `Intl.RelativeTimeFormat`, and the exact time in a tooltip. The server renders a fixed string, so hydration does not change the text.
- [x] 1.8-15 `suggestions`: a scrolling row of prompt chips. Picking one fills the prompt.
- [x] 1.8-16 `context-meter`: how many tokens of the model's window are used, built on `meter`.
- [x] 1.8-17 `reasoning`: the model's thinking in a collapsible panel, with its duration. It stays open while it streams.
- [x] 1.8-18 `plan`: an agent's task list with pending, running, done and failed steps, updated as it streams.
- [x] 1.8-19 `tool`: one tool call with its name, status, input and output, and approve and deny buttons when the call needs approval. It renders terminal output, file diffs, search results or generic JSON.
- [x] 1.8-20 `sources`: a list of sources, and inline citations that show their source on a hover card.
- [x] 1.8-21 `model-picker`: a searchable model list built on `combobox`.
- [x] 1.8-22 `theme-switcher`: light, dark and system, plus a theme menu when the app lists its themes.
- [x] 1.8-23 Blocks: `prompt-01` (a centered composer with suggestions), `answer-01` (an answer with its sources), `agent-01` (plan, trace, tool calls and approvals), `chat-03` (chat with an artifact panel) and `ai-settings-01` (models, keys and usage).
- [x] 1.8-24 Block metadata: every block has `meta.category` and `meta.tags`. `tools/registry/build.ts` and `items.ts` carry them, and the MCP server in `src/mcp.ts` searches by them.
- [x] 1.8-25 Agent skill: an Ivorie skill that tells coding agents how to add parts, pick a theme and follow the conventions. `ivorie init` writes it next to the AGENTS.md section.
- [x] 1.8-26 Motion: a spike first, to check whether `animate.leave` runs when a cdk overlay detaches. Then `--iv-duration-*` and `--iv-ease-*` in `theme.css`, set by the motion dial, and close animations for dialog, alert dialog, drawer, popover, hover card, tooltip, menus, select, combobox, command and toast. Accordion and collapsible animate their height with a `grid-template-rows` transition. Under reduced motion, everything closes at once.
- [x] 1.8-27 Docs search: `tools/docs/build.ts` builds an index, and a ⌘K dialog on `iv-command` loads it the first time it opens.
- [x] 1.8-28 Pearl theme: a new Ivorie theme made with `tools/styles/own/`, and the template's default.
- [x] 1.8-29 `ivorie create <dir> --template <name>`: writes an app from the registry and installs its packages. Templates live in `templates/<name>/` as workspace projects. New gates build each template, run the SSR smoke with axe on every route, and hold the first load under 170 kB of gzipped JavaScript.
- [x] 1.8-30 AI chat template: a thread list, a composer with attachments and a model picker, streamed answers with reasoning, tools, plan and sources, and an artifact panel. It runs on a mock stream behind one service interface; the "Connect a model" guide shows how to swap in a real backend. Threads live in memory. Theme: Pearl.
- [x] 1.8-31 Template docs page: screenshots, a live demo and the create command.
- [x] 1.8-32 `vr` gate: `tools/vr/` takes Playwright screenshots of every `/preview/` page at 375, 768 and 1280 px, in light and dark. The images stay out of git. CI keeps the accepted set as an artifact of the last `main` run, and a local run compares against `.vr/` (gitignored).
- [x] 1.8-33 Release: a review of the whole change, the CHANGELOG entry, the home and changelog pages, the counts and post drafts in README and LAUNCH.md, and one release commit.

Form controls and their blocks, first planned for 1.9.0, also ship in 1.8.0. Each form control implements `ControlValueAccessor` and works with reactive forms, `ngModel` and signal forms.

- [x] 1.8-34 `date-picker`: single date and range on `calendar` in a popover; presets ("Last 7 days"); two months on wide screens; typed entry.
- [x] 1.8-35 `time-field`: hour and minute segments; 12 or 24 h by locale; arrow keys step.
- [x] 1.8-36 `number-field`: steppers; `Intl` format and parse; min, max and step; the wheel is off by default.
- [x] 1.8-37 `tags-input`: chips; paste splits on comma and newline; Backspace edits the last chip; a max; validation.
- [x] 1.8-38 `password-input`: show or hide; a rule list with a strength meter.
- [x] 1.8-39 `file-upload`: dropzone, file list, progress as an input, image previews, type and size checks. The app sends the file.
- [x] 1.8-40 `color-picker`: area, hue and alpha; hex and oklch fields; swatches; EyeDropper when the browser has it.
- [x] 1.8-41 `rating`: stars or any icon; half steps; read-only.
- [x] 1.8-42 `stepper`: horizontal or vertical; linear or free; each step's validity comes from the form.
- [x] 1.8-43 `editable`: inline edit. Enter saves, Escape cancels, blur saves.
- [x] 1.8-44 `mention`: `@` and `/` triggers in a textarea, with a listbox. `prompt-input` can use it.
- [x] 1.8-45 Blocks: auth (`forgot-password-01`, `verify-01`, `two-factor-01`, `magic-link-01`), onboarding (`onboarding-01` step wizard, `onboarding-02` welcome checklist) and settings (`settings-01` profile to `settings-07` API keys: security, notifications, appearance, billing, team members).
- [x] 1.8-46 CLI `ivorie list` and `ivorie diff`.
- [x] 1.8-47 Blocks gallery with a category filter on the docs site.
- [x] 1.8-48 Release: counts, CHANGELOG entry, docs and one release commit.

Exit gate: `npm run check` passes with the `size`, `vr` and template gates; `npm run smoke:pack` and `npm run smoke:cli` pass; `ivorie create` makes a working AI chat app on Windows and Linux, and its first load is within budget.

Known issue: `smoke-ssr` can time out on a busy machine, for example right after the docs build. Run it again on its own.

## Releases

| Release | What | Status |
|---|---|---|
| 1.8.0 | AI chat and agent parts, form controls and their blocks, `ivorie create`, AI chat template, Pearl theme, motion, docs search | ready, not yet published |
| 1.9.0 | Data and productivity parts, Dashboard template, Frame theme | planned |
| 1.10.0 | Effects, typography, marketing blocks, Landing template, Inlay theme | planned |
| 2.0.0 | Angular 23; legacy themes and 1.5 names removed; API renames | planned, after Angular 23 ships |

Releases 1.8 to 1.10 only add features. Every breaking change waits for 2.0.0.

## 2.0.0

- Remove the legacy themes (vega, maia, rhea, lyra) and the 1.5 names: `style-<name>.css`, `.style-<name>`, `graphite`, `--preset`, `--style`, `--theme <accent>` and the old `components.json` keys.
- Put the carousel gutter after each slide (`-mr-4` / `pr-4`), so a snapped slide shows in full. This moved out of 1.6.0 because it breaks custom gutters.
- Require Angular 23, and rename inputs and outputs after an API audit. `ivorie migrate` handles each change.

## Any time

- **Angular 23** is due about June 2027 (majors ship yearly since 22). The `angular-next` CI job gives early warning. When it lands: `ng update`, `npm run check`, then raise the peer range. See [COMPAT](docs/COMPAT.md). It ships in 2.0.0.

## Backlog

Not scheduled.

- **AI tools:** a CLI guide icon example for apps that do not use lucide; block docs that mix import bases; the import line for a top-level `path`; chart page names in the MCP tool description; an npm variant of the AGENTS.md block; a note when CLAUDE.md is a link to AGENTS.md; bundled versions in `THIRD-PARTY-LICENSES.txt`; stronger tests for the SDK import and the `soon` rule.
- **AI tools, later:** `ivorie mcp init` and `llms-full.txt`.
- **Build:** the optional `@angular/build:library` builder in place of ng-packagr.
- **Mono font slot:** `--font-mono`, with a `fontMono` preset key, a CLI `--font-mono` flag, a playground picker and more mono fonts. Mono and its titles would read it.
- **Toast:** move focus somewhere sensible after an action closes the toast. Today it drops to `<body>`.
- **Site:** on a slow first tap, the header menu's docs nav can arrive a beat late. Before hydration, the side nav's links do a full page load.
- **Docs:** versioned docs.
- **CLI:** `ivorie list`, `ivorie diff`, third-party registries and an interactive picker.
- Not needed: `direction`. `@angular/cdk/bidi` `Dir` covers it.
