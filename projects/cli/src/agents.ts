// The Ivorie section of AGENTS.md, for AI tools that work on the app. `ivorie init` writes it; /docs/mcp shows it.
import { rewritePrefix } from './prefix.ts';

const RULES = `## UI components: Ivorie

This app uses Ivorie: Angular components copied into \`<path>\`. \`components.json\` holds the path, selector prefix, theme and icon library.

- Before you write UI by hand, look for a component. List: https://inlaylab.github.io/ivorie/llms.txt, or the MCP server (\`npx -y ivorie@latest mcp\`).
- Add one with \`npx ivorie add <name>\`. Read its docs first, and do not guess selectors or inputs.
- Import from the copy: \`<path>/<name>/public-api\`, as a relative path.
- Many parts are directives on native elements: \`<button ivButton>\`, not \`<iv-button>\`. Components with several parts export an array, for example \`IV_CARD_IMPORTS\`.
- Style with theme tokens (\`bg-primary\`, \`text-muted-foreground\`), not raw colors. Change the look with \`npx ivorie apply <theme>\`, not in the theme files.
- The copied files are yours to edit, but do not reformat them or change their change detection.`;

export function agentsSection({ path, prefix }: { path: string; prefix: string }): string {
  // The prefix first: the app's path is not Ivorie code.
  return `<!-- ivorie:start -->\n${rewritePrefix(RULES, prefix).replaceAll('<path>', () => path)}\n<!-- ivorie:end -->`;
}
