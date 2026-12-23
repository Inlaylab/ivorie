// The app templates. Each has a live demo at demo/<name>/. Plain data: the server routes import it to prerender their view pages.
import { IVORIE } from '../../generated/cli';

export const TEMPLATES = [
  { name: 'ai-chat', title: 'AI chat', text: 'Threads, streaming answers, tool calls and a file panel.', command: `${IVORIE} create my-chat --template ai-chat` },
  { name: 'dashboard', title: 'Dashboard', text: 'A chart, a customers table, a board, a calendar, an inbox and settings.', command: `${IVORIE} create my-admin --template dashboard` },
  { name: 'landing', title: 'Landing', text: 'A home page, a blog, a changelog, legal pages and a waitlist.', command: `${IVORIE} create my-site --template landing` },
];
