/**
 * The runs the home demo replays. Each `result` is lines the MCP server really returns for that call:
 * projects/cli/test/mcp.test.ts runs every call and compares, so the demo cannot drift from the product.
 * No imports: that test loads this file in Node.
 */
export interface AgentCall {
  tool: 'list_components' | 'get_component_docs' | 'add_components';
  args: Record<string, unknown>;
  result: string;
}

export interface AgentRun {
  id: string;
  label: string;
  prompt: string;
  block: string;
  calls: AgentCall[];
  done: string;
}

export const AGENT_RUNS: AgentRun[] = [
  {
    id: 'users',
    label: 'Users',
    prompt: 'Build a page to manage users.',
    block: 'users-01',
    calls: [
      {
        tool: 'list_components',
        args: { query: 'users', kind: 'block' },
        result: 'users-01 (block): A members table with filter chips, row selection, sorting, paging and a floating action bar.',
      },
      {
        tool: 'get_component_docs',
        args: { name: 'users-01' },
        result: '# Users 01\n> A members table with filter chips, row selection, sorting, paging and a floating action bar.\nAdd to your app: `npx ivorie add users-01`',
      },
      {
        tool: 'add_components',
        args: { names: ['users-01'] },
        result: 'wrote  src/app/blocks/users-01/data.ts\nwrote  src/app/blocks/users-01/users-01.ts',
      },
    ],
    done: 'Done. The page and the parts it needs are in your app: 50 files.',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    prompt: 'Build the dashboard people see first.',
    block: 'dashboard-01',
    calls: [
      {
        tool: 'list_components',
        args: { query: 'dashboard', kind: 'block' },
        result: [
          'dashboard-01 (block): A dashboard with an inset sidebar, stat cards, an interactive area chart and a data table.',
          'dashboard-02 (block): An analytics dashboard with KPI cards, an interactive area chart, a stacked bar chart and a line chart.',
          'dashboard-03 (block): A sales dashboard with stat cards, a donut with the total, a target ring, top products and recent sales.',
          'dashboard-04 (block): A product usage dashboard with a floating sidebar, a line chart, a radar, a seat ring and a gain/loss bar chart.',
        ].join('\n'),
      },
      {
        tool: 'get_component_docs',
        args: { name: 'dashboard-01' },
        result: '# Dashboard 01\n> A dashboard with an inset sidebar, stat cards, an interactive area chart and a data table.\nAdd to your app: `npx ivorie add dashboard-01`',
      },
      {
        tool: 'add_components',
        args: { names: ['dashboard-01'] },
        result: 'wrote  src/app/blocks/dashboard-01/dashboard-01.ts\nwrote  src/app/blocks/dashboard-01/data.ts',
      },
    ],
    done: 'Done. The page and the parts it needs are in your app: 83 files.',
  },
  {
    id: 'login',
    label: 'Login',
    prompt: 'Add a sign-in page.',
    block: 'login-01',
    calls: [
      {
        tool: 'list_components',
        args: { query: 'login', kind: 'block' },
        result: [
          'login-01 (block): A simple login form in a card, with email, password and a Google button.',
          'login-02 (block): A two-column login page with a cover panel and a GitHub button.',
          'login-03 (block): A login card on a muted page, with Apple and Google first.',
          'login-04 (block): A login card with a cover panel and icon buttons for Apple, Google and GitHub.',
          'login-05 (block): An email-only login with Apple and Google, and the logo on top.',
        ].join('\n'),
      },
      {
        tool: 'get_component_docs',
        args: { name: 'login-01' },
        result: '# Login 01\n> A simple login form in a card, with email, password and a Google button.\nAdd to your app: `npx ivorie add login-01`',
      },
      {
        tool: 'add_components',
        args: { names: ['login-01'] },
        result: 'wrote  src/app/blocks/login-01/components/login-form.ts\nwrote  src/app/blocks/login-01/login-01.ts',
      },
    ],
    done: 'Done. The page and the parts it needs are in your app: 23 files.',
  },
];
