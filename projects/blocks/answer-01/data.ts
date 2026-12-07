export const question = 'How many requests can one API key send?'

export const sources = [
  { title: 'Rate limits', url: 'https://example.com/docs/limits', snippet: 'Each key can send 600 requests a minute.' },
  { title: 'Handling 429 responses', url: 'https://example.com/docs/errors', snippet: 'Wait for the time in Retry-After.' },
]

/** Paragraphs, each citing one source by its position. */
export const answer = [
  { text: 'Each key can send 600 requests a minute. The window slides, so a burst counts for 60 seconds.', source: 0 },
  { text: 'Over the limit, the API answers 429. Wait for the time in the Retry-After header, then try again.', source: 1 },
]
