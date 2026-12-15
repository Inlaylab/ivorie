import { Injectable, inject, signal } from '@angular/core';
import { ChatClient, Message } from './chat-client';

export interface Thread {
  id: string;
  title: string;
  messages: Message[];
  status: 'ready' | 'submitted' | 'streaming' | 'error';
}

const SAMPLE: Thread = {
  id: 'welcome',
  title: 'Release notes for 2.4',
  status: 'ready',
  messages: [
    { id: 'w1', role: 'user', text: 'Draft release notes for version 2.4.' },
    {
      id: 'w2',
      role: 'assistant',
      text: 'Version 2.4 fixes the tax rate on invoices after a plan change. It adds scheduled CSV exports.',
      reasoning: 'Lead with the fix, then the new feature.',
      plan: [{ title: 'Read the merged changes', status: 'done' }],
      tools: [{ name: 'list_changes', kind: 'generic', status: 'done', args: '2.3..2.4', result: '12 changes' }],
      sources: [{ title: 'Keep a Changelog', url: 'https://keepachangelog.com/' }],
      artifact: { name: 'release-notes.md', language: 'markdown', code: '## 2.4\n\n- Fixed: invoice tax rate.\n- New: scheduled CSV exports.' },
    },
  ],
};

/** The threads and their streams. */
// shortcut: threads live in memory and are gone after a reload; load and save them in your backend.
@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly client = inject(ChatClient);
  readonly threads = signal<readonly Thread[]>([SAMPLE]);
  private readonly running = new Map<string, AbortController>();
  private count = 0;

  thread(id: string | undefined): Thread | undefined {
    return this.threads().find((t) => t.id === id);
  }

  /** Adds the user's message, starts the reply and returns the thread's id. A new thread when `id` is unknown. */
  send(id: string | undefined, text: string, files: string[], model: string): string {
    const known = this.thread(id);
    const threadId = known?.id ?? this.nextId();
    if (!known) {
      const title = text.trim().slice(0, 40) || files[0];
      this.threads.update((list) => [{ id: threadId, title, messages: [], status: 'ready' }, ...list]);
    }
    const message: Message = { id: this.nextId(), role: 'user', text, files };
    this.update(threadId, (t) => ({ ...t, messages: [...t.messages, message] }));
    void this.run(threadId, model);
    return threadId;
  }

  /** The user's answer to a tool call that asked: set it, then let the model continue. */
  decide(id: string, messageId: string, tool: number, approved: boolean, model: string): void {
    this.update(id, (t) => ({
      ...t,
      messages: t.messages.map((m) =>
        m.id === messageId
          ? { ...m, tools: m.tools?.map((c, i) => (i === tool ? { ...c, status: approved ? 'running' : 'denied' } : c)) }
          : m,
      ),
    }));
    void this.run(id, model, messageId);
  }

  stop(id: string): void {
    this.running.get(id)?.abort();
  }

  private async run(id: string, model: string, continued?: string): Promise<void> {
    this.running.get(id)?.abort();
    const abort = new AbortController();
    this.running.set(id, abort);
    this.update(id, (t) => ({ ...t, status: 'submitted' }));
    const messageId = continued ?? this.nextId();
    let failed = false;
    try {
      for await (const patch of this.client.stream(this.thread(id)!.messages, model, abort.signal)) {
        if (abort.signal.aborted) break;
        this.apply(id, messageId, patch);
      }
    } catch (error) {
      failed = !abort.signal.aborted;
      if (failed) console.error(error);
    }
    // A newer run for this thread owns the status now.
    if (this.running.get(id) !== abort) return;
    this.running.delete(id);
    this.update(id, (t) => ({ ...t, status: failed ? 'error' : 'ready' }));
  }

  private apply(id: string, messageId: string, patch: Partial<Message>): void {
    this.update(id, (t) => {
      const old = t.messages.find((m) => m.id === messageId) ?? { id: messageId, role: 'assistant', text: '' };
      const next: Message = { ...old, ...patch, id: old.id, role: old.role };
      const messages = t.messages.includes(old) ? t.messages.map((m) => (m === old ? next : m)) : [...t.messages, next];
      return { ...t, status: 'streaming', messages };
    });
  }

  private update(id: string, change: (thread: Thread) => Thread): void {
    this.threads.update((list) => list.map((t) => (t.id === id ? change(t) : t)));
  }

  // Not crypto.randomUUID: it is missing on plain-HTTP pages.
  private nextId(): string {
    return `local-${++this.count}`;
  }
}
