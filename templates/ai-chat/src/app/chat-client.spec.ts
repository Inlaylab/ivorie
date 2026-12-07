import { HttpChatClient, Message } from './chat-client';

const history: Message[] = [{ id: '1', role: 'user', text: 'Hi' }];

function serve(body: string, status = 200) {
  const fetch = vi.fn(async () => new Response(body, { status, headers: { 'content-type': 'text/event-stream' } }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

async function collect(client: HttpChatClient): Promise<Partial<Message>[]> {
  const patches: Partial<Message>[] = [];
  for await (const patch of client.stream(history, 'fast', new AbortController().signal)) patches.push(patch);
  return patches;
}

describe('HttpChatClient', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('posts the history and model, and yields one patch per event', async () => {
    const fetch = serve('data: {"text":"Hel"}\n\ndata: {"text":"Hello"}\n\n');
    expect(await collect(new HttpChatClient())).toEqual([{ text: 'Hel' }, { text: 'Hello' }]);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/chat');
    expect(JSON.parse(init.body as string)).toEqual({ messages: history, model: 'fast' });
  });

  it('reads events split across chunks and CRLF line ends', async () => {
    const stream = new ReadableStream({
      start(c) {
        const text = new TextEncoder();
        c.enqueue(text.encode('data: {"te'));
        c.enqueue(text.encode('xt":"A"}\r\n\r\nevent: ping\r\n\r\ndata: {"text":"AB"}\r\n\r\n'));
        c.close();
      },
    });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(stream)));
    expect(await collect(new HttpChatClient())).toEqual([{ text: 'A' }, { text: 'AB' }]);
  });

  it('throws when the server fails, so the thread shows the error', async () => {
    serve('', 500);
    await expect(collect(new HttpChatClient())).rejects.toThrow('500');
  });
});
