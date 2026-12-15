---
title: Templates
description: Whole Angular apps made with one command. You get the source.
section: guide
order: 8
---

A template is a complete app, with the parts it uses copied into it. Pick one, then change any of it.

| Template | What it is |
|---|---|
| `ai-chat` | A chat app for a language model |
| `dashboard` | An admin app with sign-in pages |
| `landing` | A product site with a blog |

All three start in Nacre, the default theme. Each demo has a bar on top: pick another theme there, and **Get code** gives the commands for it.

```bash
npx ivorie create my-app --template dashboard
cd my-app
npm start
```

The command needs the same [requirements](docs/installation#requirements) as the CLI. It writes into a new or empty folder.

## AI chat

Threads, streaming answers, tool calls and a file panel. The [AI chat guide](docs/ai-chat-template) shows how to connect your model. [Open the demo](https://inlaylab.github.io/ivorie/view/template/ai-chat).

## Dashboard

An overview with a chart, a customers table, a board, a calendar, an inbox and settings. <kbd>Ctrl</kbd> <kbd>K</kbd>, or <kbd>⌘</kbd> <kbd>K</kbd> on a Mac, opens the list of pages. [Open the demo](https://inlaylab.github.io/ivorie/view/template/dashboard).

- **Data:** `src/app/api.ts` holds all of it, in memory. Fill its signals from your API and send each change in its methods.
- **Sign-in:** the pages are there, and the mock lets everyone in. Connect `signIn` to your server, then add a `canActivate` guard to the shell in `src/app/app.routes.ts`.
- **Rendering:** every page is built ahead of time, which suits mock data only. `src/app/app.routes.server.ts` says what to change when pages show one user's data.

## Landing

A home page, a blog, a changelog, legal pages, a contact form and a waitlist. Every page is prerendered. [Open the demo](https://inlaylab.github.io/ivorie/view/template/landing).

- **Content:** posts and pages are Markdown in `src/content/`. `npm start` and `npm run build` read it. After an edit while the app runs, use `npm run content`.
- **Forms:** they send to `src/app/site.ts`. The mock keeps nothing, so put your API calls there.
- **Samples:** the company names, quotes, prices and legal texts are samples. Replace them before you publish.
