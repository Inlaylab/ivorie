import { Injectable } from '@angular/core';
import type { IvPlanStep } from '@inlaylab/ivorie/plan';
import type { IvSource } from '@inlaylab/ivorie/sources';
import type { IvToolKind, IvToolStatus } from '@inlaylab/ivorie/tool';

export interface ToolCall {
  name: string;
  kind: IvToolKind;
  status: IvToolStatus;
  args?: unknown;
  result?: unknown;
}

/** A file the assistant wrote, shown beside the thread. */
export interface Artifact {
  name: string;
  language: string;
  code: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Names of the attached files. A real client also sends their content. */
  files?: string[];
  reasoning?: string;
  plan?: IvPlanStep[];
  tools?: ToolCall[];
  sources?: IvSource[];
  artifact?: Artifact;
}

/**
 * The one place the app talks to a model.
 *
 * `stream` yields patches of the assistant's message. Each field it sends replaces that field, so `text`
 * is the whole text so far. `history` ends with the user's message. After the user approves or denies a
 * tool call, it ends with the assistant message to continue instead. Stop when `signal` aborts.
 *
 * `HttpChatClient` connects to your own server. The API key stays there, never in the browser.
 */
export abstract class ChatClient {
  abstract stream(history: readonly Message[], model: string, signal: AbortSignal): AsyncIterable<Partial<Message>>;
}

/**
 * Posts `{ messages, model }` to `url` and reads the reply as server-sent events.
 * The `data` of each event is a JSON patch of the reply, such as `{"text":"Hello"}`.
 */
@Injectable()
export class HttpChatClient extends ChatClient {
  url = '/api/chat';

  async *stream(history: readonly Message[], model: string, signal: AbortSignal): AsyncIterable<Partial<Message>> {
    const response = await fetch(this.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: history, model }),
      signal,
    });
    if (!response.ok || !response.body) throw new Error(`Chat failed: ${response.status}`);
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return;
      const events = (buffer + value).replaceAll('\r\n', '\n').split('\n\n');
      buffer = events.pop()!; // the last event may still be arriving
      for (const event of events) {
        const data = event.split('\n').filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim());
        if (data.length) yield JSON.parse(data.join('\n')) as Partial<Message>;
      }
    }
  }
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
  });

const SOURCES: IvSource[] = [
  { title: 'Indexes and ORDER BY', url: 'https://www.postgresql.org/docs/current/indexes-ordering.html', snippet: 'An index can return rows already sorted.' },
  { title: 'Multicolumn indexes', url: 'https://www.postgresql.org/docs/current/indexes-multicolumn.html', snippet: 'Put the column you filter on by equality first.' },
];

const ARTIFACT: Artifact = {
  name: 'add-orders-index.sql',
  language: 'sql',
  code: 'create index concurrently\n  orders_customer_date\n  on orders (customer_id, created_at desc);',
};

// Plain words: the template ships no Markdown parser, so marks would show as typed.
const ANSWER =
  'The orders page filters by customer and sorts by date. One index on both columns serves the filter and the sort.\n\nI wrote the migration to add-orders-index.sql. Approve the command above to run it.';

/** Plays a canned run so the app works with no backend. */
@Injectable()
export class MockChatClient extends ChatClient {
  /** Milliseconds between steps. */
  delay = 250;

  async *stream(history: readonly Message[], _model: string, signal: AbortSignal): AsyncIterable<Partial<Message>> {
    const last = history[history.length - 1];
    const patches = last.role === 'assistant' ? this.afterApproval(last) : this.answer();
    for (const [patch, steps] of patches) {
      await wait(this.delay * steps, signal);
      if (signal.aborted) return;
      yield patch;
    }
  }

  private *answer(): Iterable<[Partial<Message>, number]> {
    const plan = (read: IvPlanStep['status'], write: IvPlanStep['status']): IvPlanStep[] => [
      { title: 'Read the query', status: read },
      { title: 'Write the migration', status: write },
      { title: 'Run the migration', status: 'pending' },
    ];
    const search: ToolCall = { name: 'search_docs', kind: 'search', status: 'running', args: 'index for filter and sort' };
    yield [{ reasoning: 'The page filters by customer and sorts by date.' }, 1];
    yield [{ plan: plan('running', 'pending'), tools: [search] }, 2];
    const found: ToolCall = { ...search, status: 'done', result: SOURCES };
    yield [{ plan: plan('done', 'running'), tools: [found] }, 2];
    for (let at = 24; at < ANSWER.length + 24; at += 24) yield [{ text: ANSWER.slice(0, at) }, 0.2];
    yield [
      {
        plan: plan('done', 'done'),
        tools: [found, { name: 'run_command', kind: 'terminal', status: 'approval', args: 'npm run migrate' }],
        sources: SOURCES,
        artifact: ARTIFACT,
      },
      1,
    ];
  }

  private *afterApproval(message: Message): Iterable<[Partial<Message>, number]> {
    const denied = message.tools?.some((t) => t.status === 'denied');
    const tools = message.tools?.map<ToolCall>((t) => (t.status === 'running' ? { ...t, status: 'done', result: 'Migrated in 1.4 s' } : t));
    const plan = message.plan?.map<IvPlanStep>((s) => (s.status === 'pending' ? { ...s, status: denied ? 'failed' : 'done' } : s));
    const note = denied ? 'I did not run the migration. The file is ready when you are.' : 'The migration ran. The orders page now uses the new index.';
    yield [{ tools, plan, text: `${message.text}\n\n${note}` }, 2];
  }
}
