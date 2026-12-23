import type { IvFlowEdge, IvFlowNode } from '@inlaylab/ivorie/flow'
import type { IvSpan } from '@inlaylab/ivorie/trace-waterfall'

// One finished run of a deploy agent. Replace with the trace from your runtime.
export const run = {
  title: 'Fix the failing deploy of acme-api',
  summary: 'Run 482, started by Mei Lin on Dec 10 at 14:02 UTC.',
}

/** The graph. A step's id is also the id of its span. */
export const steps: IvFlowNode[] = [
  { id: 'plan', label: 'Plan', status: 'done', x: 128, y: 0 },
  { id: 'docs', label: 'Search docs', status: 'done', x: 0, y: 136 },
  { id: 'logs', label: 'Read build logs', status: 'done', x: 256, y: 136 },
  { id: 'draft', label: 'Draft the fix', status: 'done', x: 0, y: 272 },
  { id: 'check', label: 'Check the fix', status: 'done', x: 256, y: 272 },
]

export const edges: IvFlowEdge[] = [
  { from: 'plan', to: 'docs' },
  { from: 'plan', to: 'logs' },
  { from: 'docs', to: 'draft' },
  { from: 'logs', to: 'draft' },
  { from: 'draft', to: 'check' },
]

/** Times in ms from the start. Only the leaf spans carry tokens and cost. */
export const spans: IvSpan[] = [
  { id: 'run', name: 'deploy-fixer', kind: 'agent', start: 0, duration: 8400, status: 'ok' },
  { id: 'plan', name: 'Plan', kind: 'llm', parentId: 'run', start: 0, duration: 1300, tokens: 1240, cost: 0.0069 },
  { id: 'docs', name: 'Search docs', kind: 'step', parentId: 'run', start: 1300, duration: 1350 },
  { id: 'search-1', name: 'search_docs', kind: 'tool', parentId: 'docs', start: 1320, duration: 800, status: 'error' },
  { id: 'search-2', name: 'search_docs retry', kind: 'tool', parentId: 'docs', start: 2150, duration: 480 },
  { id: 'logs', name: 'Read build logs', kind: 'step', parentId: 'run', start: 1300, duration: 1800 },
  { id: 'read', name: 'read_logs', kind: 'tool', parentId: 'logs', start: 1340, duration: 1720 },
  { id: 'draft', name: 'Draft the fix', kind: 'step', parentId: 'run', start: 3100, duration: 3800 },
  { id: 'write', name: 'generate', kind: 'llm', parentId: 'draft', start: 3150, duration: 3700, tokens: 5210, cost: 0.0381 },
  { id: 'check', name: 'Check the fix', kind: 'step', parentId: 'run', start: 6900, duration: 1500 },
  { id: 'review', name: 'review', kind: 'llm', parentId: 'check', start: 6920, duration: 1060, tokens: 1830, cost: 0.0097 },
  { id: 'tests', name: 'run_tests', kind: 'tool', parentId: 'check', start: 8000, duration: 380 },
]

/** What each span got and gave back. */
export const payloads: Record<string, { input: unknown; output: unknown }> = {
  run: {
    input: { task: 'Fix the failing deploy of acme-api', commit: '8f3c1a2' },
    output: { result: 'Fix ready for review', filesChanged: 1, tests: '42 passed' },
  },
  plan: {
    input: { task: 'Fix the failing deploy of acme-api' },
    output: { steps: ['Search docs for the error', 'Read the build logs', 'Draft a fix', 'Run the tests'] },
  },
  docs: { input: { query: 'health check timeout' }, output: { attempts: 2, pages: ['deploys/health-checks'] } },
  'search-1': { input: { query: 'health check timeout' }, output: { error: 'timeout after 800 ms', retry: true } },
  'search-2': {
    input: { query: 'health check timeout' },
    output: { hits: [{ page: 'deploys/health-checks', score: 0.91 }] },
  },
  logs: { input: { deploy: 'dpl_2041' }, output: { cause: 'The health check asks /healthz, the app serves /health' } },
  read: {
    input: { deploy: 'dpl_2041', lines: 200 },
    output: { lines: 200, lastError: 'GET /healthz returned 404, 30 of 30 checks failed' },
  },
  draft: { input: { cause: 'Wrong health check path' }, output: { file: 'acme.deploy.json', changed: 1 } },
  write: {
    input: { model: 'balanced', cause: 'The health check asks /healthz, the app serves /health' },
    output: { patch: '- "healthCheck": "/healthz"\n+ "healthCheck": "/health"' },
  },
  check: { input: { patch: 'acme.deploy.json' }, output: { approved: true, tests: '42 passed' } },
  review: { input: { model: 'balanced', file: 'acme.deploy.json' }, output: { approved: true, notes: [] } },
  tests: { input: { command: 'npm test' }, output: { passed: 42, failed: 0 } },
}
