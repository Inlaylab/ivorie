# Design rules for the Ivorie site

Read this before any UI work in `apps/docs/`. It covers the site only. Nacre, the default theme, brings this look to demos, blocks and templates. The other seven themes keep their own.

## Direction

Editorial, as a poster: one huge headline, one flat field of saffron, and the live product set flush into it. Not a newspaper: no serif, no cream paper, no hairline columns.

Spend the boldness on the field. Everything else is black, white and space.

## Fonts

| Role | Font | Weights | Variable |
|---|---|---|---|
| Display | Science Gothic | 200, 800 | `--font-display` |
| Body, UI | Atkinson Hyperlegible Next | 400, 700 | `--font-sans` |
| Code | Atkinson Hyperlegible Mono | 400 | `--font-mono` |

- Never: Inter, Roboto, Open Sans, Arial, system-ui. Also not Geist, Space Grotesk or Archivo.
- The only fallback is the generic `sans-serif` or `monospace`.
- Mono is for code and commands, never for labels.
- Theme previews keep the theme's own font, whatever it is.

## Type scale

Each step is 3x: 16, 48, 144.

| Use | Size | Font and weight |
|---|---|---|
| Home headline | `clamp(48px, 10vw, 144px)`, line height 1 | Display 800 |
| Page title | 48px, 32px on phones | Display 800 |
| Section heading | 48px, 32px on phones | Display 200 |
| A choice set as headline (`.docs-names`) | 48px, 32px on phones | Display 800 |
| Body | 16px, line height 1.6, 70 characters at most | Body 400 |
| Controls, code, captions | 14px | Body 400 or 700, mono 400 |

- One exception: headings inside docs text are 24px at 800, h3 is 16px at 700. Readers scan docs by heading, and 48px breaks the page up.
- Nothing under 14px. Sentence case. No label above a heading. A headline has one weight and one color.

## Color

All colors are CSS variables on `.docs-shell` in `apps/docs/src/styles.css`. A site menu or dialog outside the shell takes them with the class `docs-chrome`. No hex values in components.

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--field` | `#FFC21A` | `#FFC21A` | The dominant color: the field, the chosen item, the latest release, "Before you upgrade", text selection |
| `--on-field` | `#000000` | `#000000` | Text on the field |
| `--on-field-muted` | `#453500` | `#453500` | Quiet text on the field |
| `--brand` | `#9C1C1C` | `#FF9280` | The accent: link hover and a running agent. Nothing else |
| `--background` | `#FFFFFF` | `#000000` | Page |
| `--foreground` | `#000000` | `#FFFFFF` | Text, main button, focus ring |
| `--card` | `#F2F2F2` | `#1C1C1C` | Panes |
| `--muted-foreground` | `#595959` | `#A8A8A8` | Quiet text |

- On the field the accent is always `#9C1C1C` and the focus ring is black, in both modes.
- Saffron is never text or an outline on white: it is 1.6:1 there.
- A chosen item is saffron with black text, and its text also goes from quiet to ink: saffron alone is too faint on white to carry a state.
- A page has at most two large fields; a demo's ground may be a third, small one. The Pages table says which pages have one.
- Banned: purple, indigo, gradients, glows, blur, and photographs. Where a ground or a picture is needed, draw it with our own `background` part.
- Light is the default. Dark is a full second design, not an inversion.

## Space and shape

- Every gap is a multiple of 8px. 4px only inside a control.
- Between sections: 128px, 80px on phones. Space separates sections, not a line.
- Left aligned. One left edge for the header, page and footer.
- Two radii: 0 for anything set flush into a field or the screen edge, 8px for everything else.
- No shadows on the page. Only things that float (menus, dialogs, toasts) have one.
- Borders only on inputs, tables and menus.

## Layout

- The live product is the picture. It sits in the field and runs to the screen edge. A picture may lead to the live part, never replace it. Home runs the blocks and the template demos in place; a picture shows only when a demo is not built.
- On Home only, every live demo stands on a ground (`.docs-ground`): one of our own drawings in saffron, clear in the middle, a different one in each section (halftone, curves, pixels, dots). Whole screens on it are a `.docs-window`: centered, 1216px at most, round at the top, the foot on the ground's edge. A single part sits on a card of its theme's ground, on saffron (`.docs-specimen`). Docs pages keep a plain ground.
- Docs pages fill the width: demos, code and tables run to the contents list, text keeps 70 characters.
- No two neighboring sections share a layout.
- The catalogues (Components, Blocks) may use a grid of pictures. The pictures lie directly on a band of the pane color, so a white screen keeps its edge without an outline. A filter comes first.

## Pages

Every page shares the header, the left edge, the type scale and the chosen-item mark. What differs is the job.

| Page | Job | Saffron field |
|---|---|---|
| Home | Show an agent build a real screen | First screen, the code example and close |
| Components | Find one part: a filter and pictures. Themes are on the playground | None |
| Blocks | Find one screen | None |
| Block | Judge one screen, take it | None |
| View (`/view/…`, a block or template in its own tab) | Try it in any theme, take the commands | None: one bar, then the whole screen |
| Docs, Templates, Agents, charts | Read and copy | None |
| Themes (playground) | Make a look, take the command | None: the previewed theme is the color |
| Changelog | See what changed, upgrade safely | The upgrade guide, once a version is picked |
| 404 | Get back on the path | The whole page |

## Motion

One moment: the agent run on Home plays once. Everything else answers a person's action, in 160ms. No entrance on scroll. With reduced motion, everything shows finished.

## Components: reuse, do not hand-roll

Ivorie is the Angular port of shadcn/ui, so the primitives come from our own package, one path each: `@inlaylab/ivorie/<name>`.

| Need | Import |
|---|---|
| Button, tabs, select, dialog, sidebar | `@inlaylab/ivorie/button`, `/tabs`, `/select`, `/dialog`, `/sidebar` |
| Input, kbd, skeleton, table | `@inlaylab/ivorie/input`, `/kbd`, `/skeleton`, `/table` |
| Agent run | `@inlaylab/ivorie/tool`, `/bubble`, `/suggestions` |

Site parts, from `apps/docs/src/app/`:

| Need | Part | File |
|---|---|---|
| Page title, lead, actions | `PageHeader` | `ui/page-header.ts` |
| A command with copy | `Command` | `ui/command.ts` |
| Copy button | `CopyButton` | `ui/copy-button.ts` |
| npm or CLI install | install tabs | `ui/install-tabs.ts` |
| Picture of a block, part or template | `Thumb` | `ui/thumb.ts` |
| A demo with its code | demo frame | `ui/demo-frame.ts` |
| A live block in its own theme | `PreviewFrame` | `preview/preview-frame.ts` |
| A live template in a theme | `TemplateFrame` | `preview/template-frame.ts` |
| Theme choice | `ThemePicker` | `playground/theme-picker.ts` |
| Shape, accent, light or dark over a preview | `LookBar` | `playground/look-bar.ts` |
| Every theme setting | `ThemeControls` | `playground/theme-controls.ts` |
| Block source | `BlockCode` | `pages/block-code.ts` |
| Pick one of a few | `.docs-seg` class, `.docs-names` for headline size | `styles.css` |
| Header, footer, docs nav | `SiteHeader`, `SiteFooter`, `SiteNav` | `shell/` |

## Content

- Real names, commands and counts. Counts come from generated data. No lorem ipsum, no "Feature one".
- No invented users, quotes, logos or numbers.
- A button says what it does: "Browse 104 blocks".

## Forbidden

- Three rounded cards in a row, or any row of equal cards used as a section.
- A centered hero, or a page where everything is centered.
- `rgba(0,0,0,.1)` shadows.
- A badge over the headline, dots between words, arrows added to links, numbered sections that are not steps.

## Before you finish

WCAG 2.2 AA. Axe clean. No sideways scroll at 375, 768, 1024, 1440 and 1920 px, light and dark. Touch targets 44px on phones.
