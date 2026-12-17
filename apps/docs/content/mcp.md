---
title: AI tools
description: Give AI coding tools the Ivorie docs and let them add components, with an MCP server, AGENTS.md and llms.txt.
section: guide
order: 4
---

Three things help an AI coding tool, such as Claude Code, Cursor or VS Code Copilot, write correct Ivorie code:

- The **MCP server** lists components, reads their docs and adds them.
- **AGENTS.md** in your app tells the tool how to use Ivorie. `ivorie init` writes it.
- **llms.txt** on this site lists every page as plain Markdown.

## MCP server

MCP (Model Context Protocol) lets an AI tool talk to other programs. The server runs on your machine, from the `ivorie` package:

```bash
npx -y ivorie@latest mcp
```

Your AI tool starts it for you. Start it in the app folder, the one with `components.json`, so use a project config, not a global one.

### Tools

| Name | Description |
|---|---|
| `list_components` | Lists components and blocks. Filter with `query` (text) and `kind` (`component` or `block`). |
| `get_component_docs` | The docs of a component, the source of a block, or a guide. Imports and selectors match your `components.json`. |
| `add_components` | Copies components into your app, like `ivorie add`. Keeps files you changed. Never installs packages: it returns the install command. |

The docs come with the package, so they match its version. An app without `components.json` gets the npm imports, and `add_components` asks for `ivorie init`.

### Claude Code

```bash
claude mcp add --scope project ivorie -- npx -y ivorie@latest mcp
```

### Cursor

In `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ivorie": { "command": "npx", "args": ["-y", "ivorie@latest", "mcp"] }
  }
}
```

### VS Code

In `.vscode/mcp.json`:

```json
{
  "servers": {
    "ivorie": { "command": "npx", "args": ["-y", "ivorie@latest", "mcp"] }
  }
}
```

### Codex

In `.codex/config.toml`:

```toml
[mcp_servers.ivorie]
command = "npx"
args = ["-y", "ivorie@latest", "mcp"]
```

On Windows, if the tool cannot start `npx`, use the command `cmd` with the arguments `/c npx -y ivorie@latest mcp`.

## AGENTS.md

`ivorie init` adds this section to `AGENTS.md`, with your path and prefix. Text outside the markers stays as it is. Did you run `init` before 1.7? Paste it yourself:

```md
<!-- ivorie:start -->
## UI components: Ivorie

This app uses Ivorie: Angular components copied into `src/app/ui`. `components.json` holds the path, selector prefix, theme and icon library.

- Before you write UI by hand, look for a component. List: `npx ivorie list`, https://inlaylab.github.io/ivorie/llms.txt, or the MCP server (`npx -y ivorie@latest mcp`).
- Add one with `npx ivorie add <name>`. Read its docs first, and do not guess selectors or inputs.
- Import from the copy: `src/app/ui/<name>/public-api`, as a relative path.
- Many parts are directives on native elements: `<button ivButton>`, not `<iv-button>`. Components with several parts export an array, for example `IV_CARD_IMPORTS`.
- Style with theme tokens (`bg-primary`, `text-muted-foreground`), not raw colors. Change the look with `npx ivorie apply <theme>`, not in the theme files.
- The copied files are yours to edit, but do not reformat them or change their change detection.
<!-- ivorie:end -->
```

With the npm package, replace the `ivorie add` and import lines with: import from `@inlaylab/ivorie/<name>`.

Claude Code reads `AGENTS.md` on its own only when the app has no `CLAUDE.md`. With a `CLAUDE.md`, add this line to it:

```md
@AGENTS.md
```

## llms.txt

[llms.txt](https://inlaylab.github.io/ivorie/llms.txt) lists every page. Each page is also plain Markdown at `docs/<page>.md`, with its demo code, for example [button.md](https://inlaylab.github.io/ivorie/docs/button.md).
