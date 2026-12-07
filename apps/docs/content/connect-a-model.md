---
title: Connect a model
description: Stream a model's reply into the chat parts, with fetch and server-sent events or with the AI SDK.
section: guide
order: 8
---

The chat parts render messages; they do not call a model. This page connects them to one, in two ways. Both start from the [Chat 02](blocks?category=ai) block, whose messages are `{ id, role, text }`.

Call the model from your server, never from the browser: the API key must stay on the server.

## fetch and server-sent events

Your server answers `POST /api/chat` with `content-type: text/event-stream` and one event per piece of text:

```text
data: {"delta":"Version 2.4 "}

data: {"delta":"fixes the tax rate."}

data: [DONE]
```

`EventSource` only sends `GET` requests without a body, so read the stream with `fetch`. This reader yields the `data` of each event. It expects `\n` line ends, as your own server sends:

```ts
export async function* readEvents(response: Response): AsyncGenerator<string> {
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    const events = buffer.split('\n\n');
    buffer = events.pop()!; // the last event may still be arriving
    for (const event of events)
      for (const line of event.split('\n')) if (line.startsWith('data:')) yield line.slice(5).trimStart();
  }
}
```

In the block, replace `send`, `stop` and `reply` with these. An `AbortController` makes Stop cancel the request:

```ts
private controller?: AbortController;

protected async send({ text }: PromptInputMessage): Promise<void> {
  this.add({ id: crypto.randomUUID(), role: 'user', text });
  this.status.set('submitted');
  this.controller = new AbortController();
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: this.messages() }),
      signal: this.controller.signal,
    });
    if (!response.ok) throw new Error(`Chat failed: ${response.status}`);
    const id = crypto.randomUUID();
    this.add({ id, role: 'assistant', text: '' });
    this.status.set('streaming');
    for await (const data of readEvents(response)) {
      if (data === '[DONE]') break;
      const { delta } = JSON.parse(data) as { delta: string };
      this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, text: m.text + delta } : m)));
    }
    this.status.set('ready');
  } catch (error) {
    this.status.set(error instanceof DOMException && error.name === 'AbortError' ? 'ready' : 'error');
  }
}

protected stop(): void {
  this.controller?.abort();
}
```

The request starts from a click, so it never runs during server rendering.

## AI SDK

The [AI SDK](https://ai-sdk.dev) has an Angular client, `@ai-sdk/angular`. Its `Chat` class posts to `/api/chat` and reads the AI SDK UI message stream. Its status names are the ones `prompt-input` takes, so they pass straight through.

```bash
npm install ai @ai-sdk/angular
```

The server route, here with Express, as in the [AI SDK Angular guide](https://ai-sdk.dev/docs/getting-started/angular):

```ts
import { convertToModelMessages, pipeUIMessageStreamToResponse, streamText, toUIMessageStream, type UIMessage } from 'ai';

app.post('/api/chat', async (req, res) => {
  const { messages }: { messages: UIMessage[] } = req.body;
  const result = streamText({ model: 'anthropic/claude-sonnet-5.5', messages: await convertToModelMessages(messages) });
  await pipeUIMessageStreamToResponse({ response: res, stream: toUIMessageStream({ stream: result.stream }) });
});
```

In the block, `Chat` holds the messages and the status. Its messages have `parts`; join the text parts for `iv-response`:

```ts
import { Chat } from '@ai-sdk/angular';
import type { UIMessage } from 'ai';

export class Chat02 {
  protected readonly chat = new Chat({});

  protected text(message: UIMessage): string {
    return message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
  }

  protected send({ text }: PromptInputMessage): void {
    this.chat.sendMessage({ text });
  }
}
```

```html
@for (message of chat.messages; track message.id) {
  <iv-message-scroller-item [messageId]="message.id" [scrollAnchor]="message.role === 'user'">
    <app-chat-02-message
      [message]="{ id: message.id, role: message.role === 'user' ? 'user' : 'assistant', text: text(message) }"
      [streaming]="chat.status === 'streaming' && $last"
    />
  </iv-message-scroller-item>
}
…
<form ivPromptInput [status]="chat.status" (send)="send($event)" (stop)="chat.stop()">
```

`chat.messages`, `chat.status` and `chat.error` are read as properties; signals behind them update the view. Show `chat.error.message` in an [alert](docs/alert) when the status is `error`.

### The stream format

To answer `Chat` from a server that does not use the AI SDK, send the UI message stream yourself: server-sent events with the header `x-vercel-ai-ui-message-stream: v1`.

```text
data: {"type":"start","messageId":"msg_1"}

data: {"type":"text-start","id":"t1"}

data: {"type":"text-delta","id":"t1","delta":"Version 2.4 "}

data: {"type":"text-delta","id":"t1","delta":"fixes the tax rate."}

data: {"type":"text-end","id":"t1"}

data: {"type":"finish"}

data: [DONE]
```

A failure is `{"type":"error","errorText":"…"}`. The [stream protocol](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol) lists the other parts: reasoning, tool calls and data.

## Markdown

Replies are Markdown. Add a parser once, as [response](docs/response) shows, and every reply renders it while it streams.
