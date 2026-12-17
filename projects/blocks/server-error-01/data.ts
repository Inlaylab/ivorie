/** The failed request. Fill it from your error response. */
export const request = {
  id: 'req_8f2c41d0a97b',
  time: '2026-11-23 10:42 UTC',
  statusUrl: 'https://status.acme.dev',
}

/** Run the failed request again; true when it works. This stand-in always fails. */
export async function retryRequest(): Promise<boolean> {
  await new Promise((done) => setTimeout(done, 800))
  return false
}
