import { Routes } from '@angular/router';

const auth = () => import('./auth-page');

// Nothing here asks who the user is: add a `canActivate` guard to the shell when your API can tell.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shell'),
    children: [
      { path: '', loadComponent: () => import('./overview-page'), title: 'Overview, Acme' },
      { path: 'customers', loadComponent: () => import('./customers-page'), title: 'Customers, Acme' },
      { path: 'board', loadComponent: () => import('./board-page'), title: 'Board, Acme' },
      { path: 'calendar', loadComponent: () => import('./calendar-page'), title: 'Calendar, Acme' },
      { path: 'inbox', loadComponent: () => import('./inbox-page'), title: 'Inbox, Acme' },
      {
        path: 'settings',
        loadComponent: () => import('./settings/settings-page'),
        children: [
          { path: '', loadComponent: () => import('./settings/profile'), title: 'Settings, Acme' },
          { path: 'billing', loadComponent: () => import('./settings/billing'), title: 'Billing, Acme' },
          { path: 'team', loadComponent: () => import('./settings/team'), title: 'Team, Acme' },
          { path: 'api-keys', loadComponent: () => import('./settings/api-keys'), title: 'API keys, Acme' },
        ],
      },
    ],
  },
  { path: 'sign-in', loadComponent: auth, data: { kind: 'sign-in' }, title: 'Sign in, Acme' },
  { path: 'sign-up', loadComponent: auth, data: { kind: 'sign-up' }, title: 'Create your account, Acme' },
  { path: 'forgot-password', loadComponent: auth, data: { kind: 'forgot-password' }, title: 'Reset your password, Acme' },
  { path: '**', loadComponent: () => import('./not-found-page'), title: 'Page not found, Acme' },
];
