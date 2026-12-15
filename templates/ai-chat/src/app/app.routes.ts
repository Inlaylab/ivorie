import { Routes } from '@angular/router';
import { ChatPage } from './chat-page';

export const routes: Routes = [
  { path: '', component: ChatPage, title: 'New chat' },
  { path: 'c/:id', component: ChatPage, title: 'Chat' },
  { path: '**', redirectTo: '' },
];
