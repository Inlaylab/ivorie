---
title: AI chat template
description: A whole AI chat app in Angular, made with one command and ready to connect to your model.
section: guide
order: 9
---

The AI chat template is a complete app, not a single block. You get the source, so you can change any of it. It starts in Nacre, the default theme.

[Try the live demo](https://inlaylab.github.io/ivorie/view/template/ai-chat). It answers from the mock stream.

<img src="thumbs/template/ai-chat-light.webp" width="1280" height="800" alt="The AI chat app: a thread list, and an answer with its plan, a tool call and a file" />

<img src="thumbs/template/ai-chat-dark.webp" width="1280" height="800" alt="The same app in dark mode" />

## Create the app

```bash
npx ivorie create my-chat --template ai-chat
```

The command writes the app into `my-chat/` and installs its packages. It needs the same [requirements](docs/installation#requirements) as the CLI. Then start it:

```bash
cd my-chat
npm start
```

## What it contains

- A thread list.
- A composer with attachments and a [model picker](docs/model-picker).
- Streaming answers with [reasoning](docs/reasoning), [tool calls](docs/tool), a [plan](docs/plan) and [sources](docs/sources).
- An artifact panel beside the conversation.

## Connect a model

A new app answers from a mock stream, so it runs with no API key. Three steps connect a real model. The key stays on your server, never in the browser.

**1. Install the AI SDK and set your key.** This example uses the [AI Gateway](https://vercel.com/docs/ai-gateway); any [AI SDK provider](https://ai-sdk.dev/providers) works.

```bash
npm install ai
export AI_GATEWAY_API_KEY=your-key
```

**2. Add the route to `src/server.ts`**, above the line that serves static files. It sends the reply so far as one event per piece of text:

```ts
import { streamText } from 'ai';

app.post('/api/chat', express.json(), async (req, res) => {
  const { messages } = req.body as { messages: { role: 'user' | 'assistant'; text: string }[] };
  const abort = new AbortController();
  res.on('close', () => abort.abort());
  const result = streamText({
    model: 'anthropic/claude-sonnet-5.5',
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
    abortSignal: abort.signal,
  });
  res.setHeader('content-type', 'text/event-stream');
  let text = '';
  for await (const delta of result.textStream) {
    text += delta;
    res.write(`data: ${JSON.stringify({ text })}\n\n`);
  }
  res.end();
});
```

**3. Use `HttpChatClient` in `src/app/app.config.ts`:**

```ts
{ provide: ChatClient, useClass: HttpChatClient },
```

Run `npm start` and send a message. `ng serve` runs `server.ts`, so the route works in development too.

### What the route can send

Each event's `data` is a JSON patch of the reply. A field you send replaces that field, so `text` is the whole text so far. Send `reasoning`, `plan`, `tools`, `sources` or `artifact` the same way, and the screen shows them. The `Message` type in `chat-client.ts` lists every field.

The request body also has `model`, the id picked in the composer. Map it to your models in the route. [Connect a model](docs/connect-a-model) shows other ways to read a stream.
