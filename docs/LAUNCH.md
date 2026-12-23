# Launch plan

How 2.0.0 reaches Angular developers, and how to keep new people coming after it. Post drafts are at the end.

## Goal

Get people to try Ivorie, then to come back. Stars follow from that.

| | 2026-12-14 | End of January | End of March |
|---|---|---|---|
| GitHub stars | 3 | 100 | 300 |
| Issues or discussions from people outside the project | 0 | 10 | 30 |
| Pull requests from outside | 0 | 1 | 5 |
| npm downloads a month, each package | about 950 | 1,500 | 3,000 |

These are targets, not forecasts. Many npm downloads of a new package come from mirrors and bots, so watch issues more than downloads.

What a launch can do: one study of 138 AI tools found an average of 121 new stars a day after a Hacker News post and 289 after a week. The median was much lower, because a few launches got most of the stars ([study](https://arxiv.org/html/2511.04453v1)). So plan for many small posts over ten weeks, not one big day.

## Who it is for

| Audience | What they want | What to show them |
|---|---|---|
| Angular developers who start a new app | A modern look without writing CSS | The dashboard template: one command, a whole app |
| Teams with a design system | Source they can change | `npx ivorie add`, and the same parts from npm |
| People who build with AI tools | An agent that adds the right component | `npx ivorie mcp` in Claude Code or Cursor |
| Tailwind users | Themes that do not fight utilities | The Themes page: eight themes, one class |

The message: **Angular UI your agent can build with. Install it, or own the source.**

## Before any post

Do these in order. Most visitors decide on the GitHub page, so it comes first.

GitHub:

- [ ] Settings → Social preview: upload `apps/docs/public/social.png` (1280 x 640, under 1 MB).
- [ ] Description: "Angular 22 components with shadcn/ui's behavior. 125 parts, 104 blocks, 8 themes, 3 app templates, an MCP server. npm package or copy-in CLI."
- [ ] Topics: keep `angular`, `component-library`, `shadcn`, `ssr`, `tailwindcss`, `typescript`. Add `angular-components`, `shadcn-ui`, `ui-components`, `signals`, `zoneless`, `mcp`, `design-system`, `admin-dashboard`, `ai-chat`.
- [ ] Turn on Discussions. Pin one: "What is missing for your app?"
- [ ] Open eight issues labeled `good first issue`, each with the file to start in. Ideas: a new block, a chart example, a missing demo, a font for the Themes page, an item from the [backlog](../ROADMAP.md#backlog).
- [ ] Publish the 2.0.0 release with its notes and image.

Product:

- [ ] npm has 2.0.0: `npm view @inlaylab/ivorie version`.
- [ ] The docs site shows 2.0.0.
- [ ] `npm run smoke:cli` passes. Then follow the README by hand in a new `ng new` app and fix every step that trips you.
- [ ] Open the site on a real phone.
- [ ] Paste a docs link in a private chat. The preview must show the image.

Clips and pictures:

- [ ] Clip 1, 20 seconds: `npx ivorie create my-app --template dashboard`, then the running app. This is the main one. Put it at the top of the README too.
- [ ] Clip 2, 20 seconds: an agent in Claude Code adds a login page through the MCP server.
- [ ] Clip 3, 15 seconds: the Themes page. Change theme, accent and radius, then copy the command.
- [ ] Pictures: the dashboard template, the AI chat template, one card in all eight themes.

Accounts:

- [ ] Reddit, Hacker News, DEV and Bluesky accounts with a name, a photo and the repo link.
- [ ] Spend two weeks answering Angular questions before you post your own work. New accounts that only post links get filtered.

## Calendar

Late December is quiet, so release now and launch in January. Post between 12:00 and 17:00 UTC (7 am to noon in New York). In the study above those hours did best, and weekdays did no better than weekends.

| When | What |
|---|---|
| 15 to 18 Dec | Release 2.0.0. GitHub setup. Short post on X, Bluesky and LinkedIn. Send the lists below. |
| 19 Dec to 3 Jan | No launch posts. Record the clips, finish the DEV article, answer questions in Angular communities. |
| Tue 5 Jan | Small launch: r/Angular2 and the Angular Discord. Ask what is missing. |
| 6 to 10 Jan | Fix what people found. Ship 2.0.1. |
| Mon 11 Jan | The DEV article. Share it on daily.dev and LinkedIn. |
| Tue 12 Jan | Show HN. Keep the next four to six hours free to answer. |
| Thu 14 Jan | r/angular, with a different post. |
| Sat 16 Jan | r/webdev, Showoff Saturday only. |
| Week of 18 Jan | r/tailwindcss. Mail the newsletters with the DEV link. |
| Thu 28 Jan | Product Hunt, if the first weeks went well. |
| February and March | One useful post a week. See [After the launch](#after-the-launch). |

Do not post in two places on the same day. You can answer only one busy thread well.

## Lists and registries

These bring visitors for years and need one afternoon.

| Where | How |
|---|---|
| [awesome-angular](https://github.com/PatrickJS/awesome-angular) | Pull request to `README.md` on the `gh-pages` branch |
| [awesome-angular-components](https://github.com/brillout/awesome-angular-components) | Its README says to add a library through devarchy.com/angular |
| [awesome-shadcn-ui](https://github.com/birobirobiro/awesome-shadcn-ui) | The form on [awesomeshadcn.dev](https://awesomeshadcn.dev/) opens the pull request. Section Ports, name `angular-ivorie`, one plain sentence |
| [MCP Registry](https://modelcontextprotocol.io/registry/quickstart) | Needs 2.0.0 on npm. `mcp-publisher init`, set the name to `io.github.Inlaylab/ivorie` and the argument to `mcp`, then `mcp-publisher login github` and `mcp-publisher publish`. An entry can be hidden later, but its data stays public |
| [Angular Addicts](https://dev.to/playfulprogramming-angular) newsletter | Comment on the latest issue, or message its author, with the DEV link |
| ng-news, Angular Love and other Angular newsletters | Look for the contact on their site. Send the DEV link and two lines |

## Rules for every post

1. Say that you made it, in the first lines.
2. Never ask for upvotes, and never ask friends to vote or comment. Hacker News, Reddit and Product Hunt all act against it. Ask for feedback.
3. Ask for a star only on your own pages: the README, the release notes, or to someone who has just thanked you.
4. Do not compare Ivorie with other Angular libraries, also when asked. Say what Ivorie does.
5. Use only the numbers under [Facts](#facts).
6. Say the limits before a reader finds them: Angular 22 only, Tailwind CSS 4 only, new.
7. Read the community's rules on the day before you post.
8. Answer every comment on the first day. Thank a critic first, then answer.
9. Rewrite the drafts in your own words. **On Hacker News this is a rule:** it does not allow text that AI wrote or edited, in posts or in comments.

## After the launch

Every release, fix and question is a reason to post. Each post teaches one thing, works without Ivorie where it can, and links to one docs page.

| Week of | Post |
|---|---|
| 1 Feb | What one month of feedback changed |
| 8 Feb | An AI chat in Angular with streaming, in 50 lines |
| 15 Feb | A table with 10,000 rows: virtual rows with signals |
| 22 Feb | Give your coding agent a component library: how the MCP server works |
| 1 Mar | Eight themes, one set of components: CSS layers in practice |
| 8 Mar | How we test text contrast for every theme and color |
| 15 Mar | Hydration without warnings: what broke and what fixed it |
| 22 Mar | What the first outside contributors built |

Habits that bring people back:

- Answer a new issue within a day. Fix small bugs in the same week, then reply in the thread where the person found it.
- Thank each contributor by name in the release notes.
- Answer "shadcn for Angular" questions on Reddit, Stack Overflow and GitHub when Ivorie solves them. Say that you made it.
- Release often. Each release is one short post with one clip.

## Measure

Write these down every Monday:

- GitHub: stars, forks, and Insights → Traffic (visitors and referrers). GitHub keeps 14 days, so take a screenshot each week.
- npm: weekly downloads of both packages.
- Issues, discussions and pull requests from outside.
- Which post each visit came from. Do more of what worked, and stop what brought nobody after two tries.

The docs site has no analytics. Referrers on GitHub are enough to start.

## Facts

Keep every post in step with these.

- Angular 22 and Tailwind CSS 4. Signals, zoneless, OnPush, server rendering.
- 125 components and data parts, one import path each: `@inlaylab/ivorie/button`.
- 104 blocks: dashboards, tables, boards, inboxes, settings, sign-in, AI chat and agent pages, and product site sections.
- Three app templates: `npx ivorie create my-app --template dashboard`, or `ai-chat`, or `landing`.
- AI parts: messages, a prompt field with attachments, a scroller that follows a streaming reply, Markdown replies, code blocks, reasoning, plans, sources, and tool calls with approval. Any model: a guide shows `fetch` with server-sent events and the AI SDK.
- 8 themes of our own (nacre, slate, frame, glass, bento, clay, mono, tint), 18 accent colors, 7 base colors, 5 icon libraries. Dials tune density, contrast, motion and more.
- Charts: line, area, bar, pie, radar, radial, scatter, funnel and heatmap. SVG, rendered on the server, with keyboard support. About 47 kB gzipped with d3-scale and d3-shape.
- For AI tools: an MCP server (`npx ivorie mcp`), an agent skill and an `AGENTS.md` section from `ivorie init`, and `llms.txt`.
- Two ways to use it: the npm package, or the CLI that copies the source into your app.
- MIT. Behavior and base classes come from shadcn/ui (MIT). Keyboard and ARIA patterns follow Radix UI. Not affiliated with either.
- Links: docs https://inlaylab.github.io/ivorie/ · code https://github.com/Inlaylab/ivorie · npm `@inlaylab/ivorie`

## Answers to have ready

| Question | Answer |
|---|---|
| Why Angular 22 only? | Every component is built on signal inputs, zoneless and the current server rendering. Older versions would need a second API. |
| When does Angular 23 work? | Angular 23 is due about June 2027. A CI job already runs against the next version every Monday. |
| Is this official shadcn? | No. It is an independent Angular port, with credit. |
| How large is it? | You ship only what you import. Every entry point has a size budget that the build checks. |
| Is it accessible? | Keyboard and ARIA follow Radix, and every component spec runs axe. Nobody outside has audited it. Accessibility bugs go first. |
| Did you use AI to build it? | Say it as it is. `CLAUDE.md` is in the repo, so people can see it. |
| Who maintains it? | Say who you are and why you use it. Point to the changelog and the roadmap. |

## Drafts

### Reddit: r/Angular2

**Title:** I built shadcn/ui-style components for Angular 22. What is missing for your app?

I have built an Angular component library since October, and I would like other people to try it.

Ivorie has 125 components with shadcn/ui's behavior, written for Angular 22: signal inputs, OnPush, zoneless, and server rendering without hydration warnings. Each component has its own import path, so you ship only what you use.

You can install it, or copy the source and change it:

```bash
# as a package
npm i @inlaylab/ivorie @angular/cdk

# as source in your app
npx ivorie init
npx ivorie add button dialog dashboard-01
```

There are also 104 blocks, charts, 8 themes, and three app templates. `npx ivorie create my-app --template dashboard` gives you an admin app with tables, a board, a calendar and sign-in pages.

It needs Angular 22 and Tailwind CSS 4. It is new, so expect rough edges.

The behavior comes from shadcn/ui, and the keyboard and ARIA patterns follow Radix UI. Both are MIT, and so is this. It is not affiliated with them.

- Docs: https://inlaylab.github.io/ivorie/
- Code: https://github.com/Inlaylab/ivorie

What is missing for your app? And where does the API feel wrong for Angular?

### Reddit: r/angular

**Title:** An Angular 22 dashboard from one command, with the source in your app (open source)

I made this, so take it as a project post. This command makes an Angular 22 admin app:

```bash
npx ivorie create my-app --template dashboard
```

You get a sidebar, an overview with charts, a customers table, a board, a calendar, an inbox, settings and sign-in pages. The component source is in your app. There is no Ivorie package to depend on.

There are two more templates: an AI chat that streams replies and asks before it runs a tool, and a product site with pricing, a blog and a changelog.

Everything uses signals and works without zone.js. It needs Angular 22 and Tailwind CSS 4.

- Live demos: https://inlaylab.github.io/ivorie/docs/templates
- Code (MIT): https://github.com/Inlaylab/ivorie

Which app would you want as the next template?

### Reddit: r/webdev, Showoff Saturday

**Title:** [Showoff Saturday] I made a shadcn/ui-style library for Angular, with eight themes you can tune live

Ivorie is an Angular 22 library with shadcn/ui's behavior. On the Themes page you pick a theme, accent, font and radius, and real screens change with it. Then you copy one command, and your app gets that exact look.

- Themes page: https://inlaylab.github.io/ivorie/playground
- Code (MIT): https://github.com/Inlaylab/ivorie

Which theme would you use, and which one needs work?

### Reddit: r/tailwindcss

**Title:** Eight themes for one set of components, switched with one class (Tailwind 4)

I build an Angular library on Tailwind CSS 4. The components hold layout only. Each look is one CSS file in `@layer components` under a class such as `.theme-glass`, so your own utilities always win.

A test checks text contrast (4.5:1 or more) for every theme with every base color, in light and dark. Glass turns solid when the browser has no `backdrop-filter`, or when the user asks for less transparency.

- Try them: https://inlaylab.github.io/ivorie/playground
- One theme's source: https://github.com/Inlaylab/ivorie/tree/main/tools/styles/own

How do you structure theme overrides like this?

### Hacker News

Write the title's end and the first comment yourself: no text from AI. Rules: [Show HN](https://news.ycombinator.com/showhn.html) and the [guidelines](https://news.ycombinator.com/newsguidelines.html).

- URL: `https://github.com/Inlaylab/ivorie`
- The title starts with `Show HN: Ivorie`. Say what it is in a few words. No exclamation mark, no praise, no numbers that add nothing.

Points for the first comment. Pick four and keep it short:

- Why you started, and what you use it for.
- A link to try it with no sign-up: the Themes page.
- Package and copied source come from one source. A test builds an app each way and compares them.
- The data table is five small signal features, not one large component. In server mode it gives you one `query()` signal.
- Components carry class hooks, and a CSS file gives them their look. That is how one set has eight themes.
- The Angular Lucide package is one file of about 10 MB, and `ng serve` loads it whole. The library carries only the icons it uses.
- The MCP server copies files but never installs a package. It returns the command, so the user sees it first.
- The limits: Angular 22 only, Tailwind 4 only, young, no outside accessibility audit.

If it gets no attention, do not delete it and post again. Wait for a large update.

### DEV article

**Title:** I built shadcn/ui for Angular 22. You can install it, or own the source.

**Tags:** angular, webdev, opensource, tailwindcss

**Cover:** `apps/docs/public/social.png`

Check DEV's current rule on AI-assisted writing before you publish.

Angular changed a lot in a short time: signals, zoneless change detection, a new control flow, better server rendering. I wanted a component library that starts from where Angular is now. So I built Ivorie.

#### Start with a whole app

```bash
npx ivorie create my-app --template dashboard
```

This makes an admin app with a sidebar, charts, tables, a board, a calendar, an inbox and sign-in pages. `ai-chat` and `landing` are the other two templates. The component source is in your app, so you can change all of it.

#### Or add it to an app you have

Use the package when you want updates from npm:

```bash
npm i @inlaylab/ivorie @angular/cdk
npm i -D tailwindcss @tailwindcss/postcss tw-animate-css
```

Use the CLI when you want to own the code:

```bash
npx ivorie init
npx ivorie add button dialog
npx ivorie add dashboard-01
```

Both come from the same source. A test builds two fresh apps, one each way, and checks that they match.

#### What the code looks like

```ts
import { IvButton } from '@inlaylab/ivorie/button';
```

```html
<button ivButton variant="outline">Save</button>
```

Each component has its own entry point, so you ship only what you import. There are 125 components, 104 blocks and a set of charts. All of them use signals and OnPush, work without zone.js, and render on the server.

#### Pick a look

The [Themes page](https://inlaylab.github.io/ivorie/playground) lets you choose a theme, accent, base color, font, radius and icon library, and shows real screens change as you pick. Then it gives you one command with a short code:

```bash
npx ivorie init --theme ivp1_…
```

The code holds the whole look, so a teammate can install the same one. There are eight themes. Slate is matte and dense, like a pro tool. Glass draws its edges with light. Tint washes every surface with your accent. Mono is a terminal.

#### Let your coding agent use it

`npx ivorie mcp` is an MCP server. It lets Claude Code, Cursor and other tools list the components, read their docs and add them to your app. It never installs a package: it gives you the command, so you see it first.

#### Accessibility

Keyboard and ARIA patterns follow Radix UI, and every component is tested with axe. For every theme, a test checks text contrast against every base color, in light and dark. Nobody outside the project has audited it yet.

#### Limits

- It needs Angular 22 and Tailwind CSS 4. Older versions are not supported.
- It is new. You will find rough edges, and I want to hear about them.

#### Thanks

The behavior comes from [shadcn/ui](https://github.com/shadcn-ui/ui), and the patterns follow [Radix UI](https://github.com/radix-ui/primitives). Both are MIT, and so is Ivorie. It is not affiliated with them.

- Docs: https://inlaylab.github.io/ivorie/
- Code: https://github.com/Inlaylab/ivorie

What does your app need that is not here?

### Short post: X, Bluesky, LinkedIn, Angular Discord

Add clip 1.

Ivorie 2.0 is out: whole Angular 22 apps from one command.

npx ivorie create my-app --template dashboard

- three templates: dashboard, AI chat, landing
- 125 components, 104 blocks, 8 themes
- an MCP server, so your coding agent can add them

Open source, MIT. I made it, and I would like your feedback.

https://inlaylab.github.io/ivorie/

### Newsletters

Subject: Ivorie 2.0, open source components for Angular 22

Hi, I made Ivorie, an MIT component library for Angular 22 with shadcn/ui's behavior. You can install it from npm or copy the source with a CLI. Version 2.0 adds three app templates and an MCP server for coding agents. This article shows how it works: <DEV link>. I hope it fits an issue.

### Product Hunt

A launch runs from 12:01 am to midnight Pacific time. Pick the date at least a day ahead.

- **Tagline:** Angular components you can install or own
- **Description:** Open source UI for Angular 22: 125 accessible components, 104 blocks, 8 themes and three app templates. Install it from npm, or copy the source and change it. An MCP server lets your coding agent add parts. Free, MIT.
- **Topics:** Developer Tools, Open Source, Design Tools
- **Gallery:** clip 1, the Themes page, the dashboard, the AI chat, one card in eight themes
- **First comment:** who you are, why you built it, what is free (all of it), and one question: what would you build first?
