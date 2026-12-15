import { lucideCalendar, lucideInbox, lucideLayoutDashboard, lucideSettings, lucideSquareKanban, lucideUsers } from '@ng-icons/lucide';

/** The app's pages: the sidebar and the command palette list them. */
export const NAV = [
  { path: '/', title: 'Overview', icon: lucideLayoutDashboard },
  { path: '/customers', title: 'Customers', icon: lucideUsers },
  { path: '/board', title: 'Board', icon: lucideSquareKanban },
  { path: '/calendar', title: 'Calendar', icon: lucideCalendar },
  { path: '/inbox', title: 'Inbox', icon: lucideInbox },
  { path: '/settings', title: 'Settings', icon: lucideSettings },
];

/** The pages inside Settings: its own menu and the command palette list them. */
export const SETTINGS = [
  { path: '/settings', title: 'Profile' },
  { path: '/settings/billing', title: 'Billing' },
  { path: '/settings/team', title: 'Team' },
  { path: '/settings/api-keys', title: 'API keys' },
];
