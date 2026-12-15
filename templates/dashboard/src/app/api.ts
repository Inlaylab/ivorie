// All the app's data. This mock keeps it in memory: to use your API, fill the signals from your requests and send
// each change in the methods. Dates are fixed, so the server and the browser render the same page.
import { Injectable, signal } from '@angular/core';
import type { IvEventCalendarEvent } from '@inlaylab/ivorie/event-calendar';
import type { IvKanbanColumn } from '@inlaylab/ivorie/kanban';

export interface Customer {
  id: string;
  name: string;
  email: string;
  plan: 'Hobby' | 'Team' | 'Business';
  status: 'active' | 'trial' | 'past-due';
  revenue: number;
  joined: string;
}

export interface Ticket {
  id: string;
  title: string;
  owner: string;
}

export interface Mail {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: string;
  unread: boolean;
  replies: string[];
}

export interface Member {
  email: string;
  name: string;
  role: 'Owner' | 'Admin' | 'Member';
}

export interface ApiKey {
  id: string;
  name: string;
  hint: string;
  created: string;
}

/** The day the mock data is told from. The calendar opens on it. */
export const TODAY = new Date(2026, 11, 15);
const at = (day: number, hour = 0, minute = 0) => new Date(2026, 11, day, hour, minute);

const customer = (name: string, plan: Customer['plan'], status: Customer['status'], revenue: number, joined: string): Customer => {
  const id = name.toLowerCase().replace(/\W+/g, '-');
  return { id, name, email: `billing@${id}.example`, plan, status, revenue, joined };
};

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  readonly user = signal({ name: 'Dana Reyes', email: 'dana@acme.example' });

  readonly stats = signal([
    { label: 'Monthly revenue', value: '$48,200', change: 8.1, note: 'against November' },
    { label: 'Active projects', value: '1,284', change: 3.4, note: 'against November' },
    { label: 'Deploys today', value: '312', change: -2.2, note: 'against yesterday' },
    { label: 'Failed builds', value: '2.4%', change: -0.6, note: 'against last week', lowerIsBetter: true },
  ]);

  readonly months = signal([
    { month: 'Jul', revenue: 31200, deploys: 5400 },
    { month: 'Aug', revenue: 34800, deploys: 6100 },
    { month: 'Sep', revenue: 36100, deploys: 6000 },
    { month: 'Oct', revenue: 41500, deploys: 7300 },
    { month: 'Nov', revenue: 44600, deploys: 7900 },
    { month: 'Dec', revenue: 48200, deploys: 8400 },
  ]);

  readonly customers = signal<Customer[]>([
    customer('Northwind', 'Business', 'active', 4200, '2025-02-11'),
    customer('Globex', 'Team', 'active', 980, '2025-04-03'),
    customer('Initech', 'Team', 'past-due', 640, '2025-05-19'),
    customer('Umbrella', 'Business', 'active', 3800, '2025-06-24'),
    customer('Hooli', 'Business', 'trial', 0, '2026-12-02'),
    customer('Vandelay', 'Hobby', 'active', 0, '2025-09-08'),
    customer('Stark Industries', 'Business', 'active', 5100, '2025-10-30'),
    customer('Wayne Labs', 'Team', 'active', 1460, '2026-01-14'),
    customer('Soylent', 'Hobby', 'trial', 0, '2026-11-27'),
    customer('Tyrell', 'Team', 'active', 720, '2026-03-05'),
    customer('Cyberdyne', 'Team', 'past-due', 540, '2026-04-22'),
    customer('Wonka', 'Hobby', 'active', 0, '2026-07-16'),
  ]);

  readonly board = signal<IvKanbanColumn<Ticket>[]>([
    {
      id: 'todo',
      title: 'To do',
      items: [
        { id: 'ACM-31', title: 'Add a rollback button to the release page', owner: 'Ana' },
        { id: 'ACM-34', title: 'Show build logs while the build runs', owner: 'Ravi' },
        { id: 'ACM-36', title: 'Email when a preview fails to start', owner: 'Mei' },
      ],
    },
    { id: 'doing', title: 'In progress', items: [{ id: 'ACM-28', title: 'Approve releases from the inbox', owner: 'Mei' }] },
    { id: 'done', title: 'Done', items: [{ id: 'ACM-22', title: 'Health checks before traffic moves', owner: 'Tom' }] },
  ]);

  readonly events = signal<IvEventCalendarEvent[]>([
    { id: '1', title: 'Billing run', start: at(1), allDay: true },
    { id: '2', title: 'Support handover', start: at(15, 9), end: at(15, 9, 30) },
    { id: '3', title: 'Pricing review', start: at(15, 9, 15), end: at(15, 11) },
    { id: '4', title: 'Call with Northwind', start: at(15, 13), end: at(15, 14) },
    { id: '5', title: 'Release 3.3', start: at(16, 16) },
    { id: '6', title: 'Team offsite', start: at(17), end: at(18), allDay: true },
    { id: '7', title: 'Tax export', start: at(22, 10), end: at(22, 12) },
  ]);

  readonly mail = signal<Mail[]>([
    { id: 'm1', from: 'Priya Nair', subject: 'Preview stays on the old commit', body: 'We pushed twice this morning, and the preview for pull request 418 still shows yesterday. Can you look?', date: '2026-12-15', unread: true, replies: [] },
    { id: 'm2', from: 'Jonas Weber', subject: 'Invoice address for December', body: 'Our company moved. Please use the new address from the next invoice.', date: '2026-12-14', unread: true, replies: [] },
    { id: 'm3', from: 'Sofia Rossi', subject: 'Moving two projects to Frankfurt', body: 'Can the move happen without downtime? The databases are about 40 GB each.', date: '2026-12-11', unread: false, replies: [] },
  ]);

  readonly plan = signal({ name: 'Team', price: '$20 a user a month', minutes: 2210, minutesIncluded: 3000 });
  readonly invoices = signal([
    { id: 'INV-1042', date: '2026-12-01', amount: '$140.00' },
    { id: 'INV-0988', date: '2026-11-01', amount: '$140.00' },
    { id: 'INV-0931', date: '2026-10-01', amount: '$120.00' },
  ]);

  readonly members = signal<Member[]>([
    { name: 'Dana Reyes', email: 'dana@acme.example', role: 'Owner' },
    { name: 'Ravi Shah', email: 'ravi@acme.example', role: 'Admin' },
    { name: 'Mei Tanaka', email: 'mei@acme.example', role: 'Member' },
  ]);

  readonly keys = signal<ApiKey[]>([{ id: 'k1', name: 'Production deploys', hint: 'acme_…7Qd2', created: '2026-08-04' }]);

  private nextKey = 2;

  /** Archived customers leave the list. Returns the undo. */
  archive(ids: ReadonlySet<string>): () => void {
    const removed = this.customers().filter((c) => ids.has(c.id));
    this.customers.update((all) => all.filter((c) => !ids.has(c.id)));
    return () => this.customers.update((all) => [...all, ...removed]);
  }

  read(id: string): void {
    this.mail.update((all) => all.map((m) => (m.id === id ? { ...m, unread: false } : m)));
  }

  reply(id: string, text: string): void {
    this.mail.update((all) => all.map((m) => (m.id === id ? { ...m, replies: [...m.replies, text] } : m)));
  }

  saveProfile(user: { name: string; email: string }): void {
    this.user.set(user);
  }

  invite(email: string): void {
    if (this.members().some((m) => m.email === email)) return;
    this.members.update((all) => [...all, { name: email.split('@')[0], email, role: 'Member' }]);
  }

  setRole(email: string, role: Member['role']): void {
    this.members.update((all) => all.map((m) => (m.email === email ? { ...m, role } : m)));
  }

  removeMember(email: string): void {
    this.members.update((all) => all.filter((m) => m.email !== email || m.role === 'Owner'));
  }

  /** Returns the secret. Your server makes real keys and shows each one only here. */
  createKey(name: string): string {
    const id = `k${this.nextKey++}`;
    this.keys.update((all) => [...all, { id, name, hint: `acme_…${id}`, created: '2026-12-15' }]);
    return `acme_demo_not_a_real_key_${id}`;
  }

  revokeKey(id: string): void {
    this.keys.update((all) => all.filter((k) => k.id !== id));
  }

  // Sign-in, sign-up and reset: resolve to null on success, or to the message to show.
  async signIn(_email: string, _password: string): Promise<string | null> {
    return null;
  }

  async signUp(_name: string, _email: string, _password: string): Promise<string | null> {
    return null;
  }

  async resetPassword(_email: string): Promise<string | null> {
    return null;
  }
}
