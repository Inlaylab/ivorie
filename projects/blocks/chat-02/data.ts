/** One message. `role` uses the AI SDK names, so its messages map straight in. */
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
}

export const title = 'Release notes for 2.4'

export const messages: ChatMessage[] = [
  { id: 'm1', role: 'user', text: 'Draft release notes for version 2.4 from the merged pull requests.' },
  {
    id: 'm2',
    role: 'assistant',
    text: 'Version 2.4 adds scheduled exports and a faster search.\n\nScheduled exports send a CSV of any saved view by email, daily or weekly. Search now returns results in under 200 ms for workspaces with a million records.\n\nFixes: invoices no longer show the wrong tax rate after a plan change, and the date picker keeps the time zone you chose.',
  },
  { id: 'm3', role: 'user', text: 'Make it shorter and lead with the fixes.' },
  {
    id: 'm4',
    role: 'assistant',
    text: 'Fixed: invoices keep the right tax rate after a plan change, and the date picker keeps your time zone.\n\nNew: scheduled CSV exports of any saved view, and search under 200 ms on large workspaces.',
  },
]

/** The canned reply the block streams. Your model's reply replaces it. */
export const sampleReply =
  'Here is a version for the changelog page.\n\nVersion 2.4 fixes the tax rate on invoices after a plan change and keeps your time zone in the date picker. It also adds scheduled CSV exports and makes search faster on large workspaces.'
