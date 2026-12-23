# Design rules for the Ivorie site

Read this before any UI work in `apps/docs/`. It covers the site only. Nacre, the default theme, brings this look to demos, blocks and templates. The other seven themes keep their own.

## Direction

Night: one huge headline on a black field, and the live product set into it, the way Linear, Vercel, Raycast and shadcn/ui show theirs. One accent, blue, and only where something is chosen. No serif, no cream paper, no decorative gradient.

Spend the boldness on the headline and the live window. Everything else is black, white and space.

## Fonts

| Role | Font | Weights | Variable |
|---|---|---|---|
| Display | Aspekta | 700 | `--font-display` |
| Body, UI | Aspekta | 400, 700 | `--font-sans` |
| Code | Atkinson Hyperlegible Mono | 400 | `--font-mono` |

- Never: Inter, Roboto, Open Sans, Arial, system-ui. Also not Geist, Space Grotesk or Archivo.
- The only fallback is the generic `sans-serif` or `monospace`. One exception: "Aspekta Fallback" is Arial scaled to Aspekta's width and height, so the headline does not jump when the font loads. It is never shown on its own.
- The build preloads the Aspekta file on every page.
- Previews and demos keep the Nacre theme's fonts (Science Gothic, Atkinson Hyperlegible Next). The site chrome does not, except numbers on Home in Atkinson Hyperlegible Next.
- Mono is for code and commands, never for labels.
- Theme previews keep the theme's own font, whatever it is.

## Type scale

Five steps: 16, 20, 32, 48, 64. Body, the line under a headline, phone headings, headings, the Home headline.

| Use | Size | Font and weight |
|---|---|---|
| Home headline | 64px, 48px on phones, line height 1.05, two lines | Display 700 |
| Page title | 48px, 32px on phones, line height 1.1 | Display 700 |
| Section heading | 48px, 32px on phones, line height 1.1 | Display 700 |
| The line under a headline (`.docs-lead`) | 20px, line height 1.5 | Body 400 |
| A fact or a version on Home (`.docs-numeral`) | 48px, 32px on phones | Atkinson Hyperlegible Next 700 |
| A choice set as headline (`.docs-names`) | 48px, 32px on phones | Display 700 |
| Body | 16px, line height 1.6, 70 characters at most | Body 400 |
| Controls, code, captions | 14px | Body 400 or 700, mono 400 |

- The Home headline is 64px: the first screen must show the live screen under it at 1366×768.
- One exception: headings inside docs text are 24px at 700, h3 is 16px at 700. Readers scan docs by heading, and 48px breaks the page up.
- Nothing under 14px. Sentence case. No label above a heading. A headline has one weight and one color, except the Home headline: its key word in the accent, the middle quiet.

## Color

All colors are CSS variables on `.docs-shell` in `apps/docs/src/styles.css`. A site menu or dialog outside the shell takes them with the class `docs-chrome`. No hex values in components.

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--field` | `#000000` | `#000000` | The field: Home's first screen and close, the changelog's upgrade guide, the 404 |
| `--on-field` | `#FFFFFF` | `#FFFFFF` | Text on the field |
| `--on-field-muted` | `#A1A1AA` | `#A1A1AA` | Quiet text on the field |
| `--docs-accent` | `#2563EB` | `#2563EB` | The chosen item, with white text (5.2:1), and "Angular" in the Home headline. Nacre's blue accent in the demos |
| `--brand` | `#9C1C1C` | `#FF9280` | The accent: link hover and a running agent. Nothing else |
| `--background` | `#FFFFFF` | `#000000` | Page |
| `--foreground` | `#000000` | `#FFFFFF` | Text, main button, focus ring |
| `--card` | `#F2F2F2` | `#1C1C1C` | Panes |
| `--muted-foreground` | `#595959` | `#A8A8A8` | Quiet text |

- The field takes the site's dark colors in both modes, and its parts take their dark variants (the `dark` class on it). On it, a window keeps its edge with a 1px white line at 12%: the one line the site draws outside inputs, tables and menus.
- Blue is never body text. A chosen item in a list (docs nav, version list, filters) is blue with white text. In the header nav the current page is ink text in medium weight, with no fill. In a segmented control (`.docs-seg`) the chosen option is a raised thumb (`--docs-thumb`) on the muted track.
- A page has at most two large fields; a demo's ground may be a third, small one. The Pages table says which pages have one.
- Home's hero is the dark field in both modes, plain black. The live window sits on the right, with a glass edge, and runs past the page edge; its foot fades. The hero window follows the site mode: white in light, dark in dark.
- Banned: purple, indigo, gradients, glows, blur, and photographs. Where a ground or a picture is needed, draw it with our own `background` part.
- Dark is the default. Light is a full second design, not an inversion.

## Space and shape

- Every gap is a multiple of 8px. 4px only inside a control.
- Between sections: 128px, 80px on phones. Space separates sections, not a line.
- Left aligned. One left edge for the header, page and footer.
- Two radii: 0 for anything set flush into a field or the screen edge, 8px for everything else.
- No shadows on the page. Only things that float (menus, dialogs, toasts) have one.
- Borders only on inputs, tables and menus.

## Layout

- Every page shares one frame: 1440px at most (`--docs-width`), centered, with a gutter of 20px to 64px (`--docs-gutter`). Header, hero, docs, catalogues and the playground start and end on the same two edges. Only drawings and black bands run to the screen's edge.
- Home first screen, top to bottom: the headline and one 20px line, with the install command and Try the themes at the foot of the right (the header has Get started); then the showcase (`preview/scene/showcase`): the main parts of the wall, live, in one fixed four-column grid. A bar over it holds the eight themes and Open in playground; when the window comes into view it shows each theme once. The window never scrolls: the cards run past its foot and fade. The top of the window shows at 1366×768.
- Home, after the first screen: the facts (counts from the generated data, then AA and MIT, with both catalogues one click away under them), Connect your agent (the one black band, `.docs-ink`: the setup on the left, the agent run on the right; its requests pick the run), the code example, a whole app, the last three releases, questions, the close.
- No wall of every part: the hero shows a few main parts. The catalogues and the playground show the rest.
- Home's hero is the black field in dark mode only (`docs-field-auto`); in light mode it is the white page, and the window fades into white. The header takes the black field only while a black hero is under it. Over white it is white.
- The live product is the picture. It sits in the field and runs to the screen edge. A picture may lead to the live part, never replace it. Home runs the blocks and the template demos in place; a picture shows only when a demo is not built.
- On Home only, every live demo stands on a ground (`.docs-ground`): one of our own line drawings (SVG, `tools/docs/grounds.ts`), clear in the middle, chosen for what the section shows: an inlay lattice behind the code you place, contours behind a whole app, engraved rosettes in the black band, rings in the close. Ink: faint white on the field, pale blue on a pane, faint blue in the black band. Whole screens on it are a `.docs-window`: centered, 1216px at most, round at the top, the foot on the ground's edge. A window with controls carries them in its black bar, never in loose groups over it. A single part sits on a card of its theme's ground, on black (`.docs-specimen`). Docs pages keep a plain ground.
- Docs pages fill the width: demos, code and tables run to the contents list, text keeps 70 characters.
- No two neighboring sections share a layout.
- The catalogues (Components, Blocks) may use a grid of pictures. The pictures lie directly on a band of the pane color, so a white screen keeps its edge without an outline. A filter comes first.

## Pages

Every page shares the header, the left edge, the type scale and the chosen-item mark. What differs is the job.

| Page | Job | Black field |
|---|---|---|
| Home | Show the main parts live, then the facts, the releases and the answers | First screen in dark mode only, the code example's result and close |
| Components | Find one part: a filter and pictures. Themes are on the playground | None |
| Blocks | Find one screen | None |
| Block | Judge one screen, take it | None |
| View (`/view/…`, a block or template in its own tab) | Try it in any theme, take the commands | None: one bar, then the whole screen |
| Docs, Templates, Agents, charts | Read and copy | None |
| Themes (playground) | Make a look, take the command | None: the previewed theme is the color |
| Changelog | See what changed, upgrade safely. Each release's "Before you upgrade" sits on a pane | The upgrade guide, once a version is picked |
| 404 | Get back on the path | The whole page |

## Motion

Motion answers a person, or plays once. It is made of Ivorie's own parts or of a theme change, so the site shows what the library does. On Home: the theme tour in the hero window (once, when it comes into view; any action stops it) and its sweep, the border beam on the picked theme, the counts rolling up, and the agent run. Everything else answers an action in 160ms. No entrance on scroll, no motion off screen. With reduced motion, everything shows finished.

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
- A badge over the headline (Home's three link chips are the one exception), dots between words, arrows added to links, numbered sections that are not steps.

## Before you finish

WCAG 2.2 AA. Axe clean. No sideways scroll at 375, 768, 1024, 1440 and 1920 px, light and dark. Touch targets 44px on phones.
