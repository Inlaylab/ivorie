export const request = {
  agent: 'Release watcher',
  title: 'Roll api back to build 4820?',
  reason: 'Errors on POST /v1/chat rose from 0.1% to 4.8% in the 6 minutes after build 4821 went live.',
}

export const answers = {
  waiting: 'Waiting for your answer.',
  approved: 'Approved. The agent is rolling api back to build 4820.',
  held: 'On hold. Build 4821 stays live.',
}

export const spend = { used: 312, limit: 500 }
