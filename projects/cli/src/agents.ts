// The Ivorie section of AGENTS.md, for AI tools that work on the app. `ivorie init` writes it; /docs/mcp shows it.
import { rewritePrefix } from './prefix.ts';

const RULES = `## UI components: Ivorie

This app uses Ivorie: Angular components copied into \`<path>\`. \`components.json\` holds the path, selector prefix, theme and icon library.

- Before you write UI by hand, look for a component. List: \`npx ivorie list\`, https://inlaylab.github.io/ivorie/llms.txt, or the MCP server (\`npx -y ivorie@latest mcp\`).
- Add one with \`npx ivorie add <name>\`. Read its docs first, and do not guess selectors or inputs.
- Import from the copy: \`<path>/<name>/public-api\`, as a relative path.
- Many parts are directives on native elements: \`<button ivButton>\`, not \`<iv-button>\`. Components with several parts export an array, for example \`IV_CARD_IMPORTS\`.
- Style with theme tokens (\`bg-primary\`, \`text-muted-foreground\`), not raw colors. Change the look with \`npx ivorie apply <theme>\`, not in the theme files.
- The copied files are yours to edit, but do not reformat them or change their change detection.`;

export function agentsSection({ path, prefix }: { path: string; prefix: string }): string {
  // The prefix first: the app's path is not Ivorie code.
  return `<!-- ivorie:start -->\n${rewritePrefix(RULES, prefix).replaceAll('<path>', () => path)}\n<!-- ivorie:end -->`;
}

export const SKILL_FILE = '.claude/skills/ivorie/SKILL.md';

const SKILL = `---
name: ivorie
description: Build UI in this Angular app with Ivorie components. Use when you add or change a page, form, dialog, table, chart, chat or theme.
---

# Ivorie

Components are copied into \`<path>\`. \`components.json\` holds the path, selector prefix, theme and icon library.

## Add a part

1. Find it: \`npx ivorie list\` (\`--type block --category ai\`), https://inlaylab.github.io/ivorie/llms.txt, or the \`list_components\` tool of \`npx -y ivorie@latest mcp\`.
2. Read its docs. Do not guess selectors or inputs.
3. \`npx ivorie add <name>\`. Blocks are whole screens (\`login-01\`, \`dashboard-01\`, \`chat-02\`): add one before you build a page by hand.
4. Import from \`<path>/<name>/public-api\`, as a relative path.

## Pick a theme

\`npx ivorie apply <theme>\`: slate, glass, bento, midnight, clay, mono, tint or pearl. Do not edit the theme files.

## Conventions

- Many parts are directives on native elements: \`<button ivButton>\`, not \`<iv-button>\`.
- Standalone components, signals (\`input\`, \`model\`, \`computed\`), OnPush, zoneless.
- Style with tokens (\`bg-primary\`, \`text-muted-foreground\`), not raw colors.
- Every control needs a name: a label or \`aria-label\`.
- The copied files are yours. Do not reformat them or change their change detection.
- \`npx ivorie diff <name>\` shows how a copy differs from the latest registry version.
`;

/** The Ivorie skill for coding agents, in the app's prefix and path. */
export function agentSkill({ path, prefix }: { path: string; prefix: string }): string {
  return rewritePrefix(SKILL, prefix).replaceAll('<path>', () => path);
}
