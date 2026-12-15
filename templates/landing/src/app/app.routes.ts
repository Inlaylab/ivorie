import { Routes } from '@angular/router';
import HomePage from './home-page';

const content = () => import('./content-page');
const form = () => import('./form-page');

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Acme, a developer platform' },
  { path: 'blog', loadComponent: () => import('./blog-page'), title: 'Blog, Acme' },
  { path: 'blog/:slug', loadComponent: content },
  { path: 'changelog', loadComponent: content, data: { page: 'changelog' } },
  { path: 'privacy', loadComponent: content, data: { page: 'privacy' } },
  { path: 'terms', loadComponent: content, data: { page: 'terms' } },
  { path: 'contact', loadComponent: form, data: { kind: 'contact' }, title: 'Contact, Acme' },
  { path: 'waitlist', loadComponent: form, data: { kind: 'waitlist' }, title: 'Join the waitlist, Acme' },
  { path: '**', loadComponent: () => import('./not-found-page'), title: 'Page not found, Acme' },
];
