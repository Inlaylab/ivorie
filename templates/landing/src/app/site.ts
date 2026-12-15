import { Injectable } from '@angular/core';

export interface Message {
  name: string;
  email: string;
  message: string;
}

/**
 * Where the forms send. This mock accepts everything and keeps nothing: put your API calls here, and reject the
 * promise when a request fails so the page can say so.
 */
@Injectable({ providedIn: 'root' })
export class SiteApi {
  async joinWaitlist(_email: string): Promise<void> {}

  async sendMessage(_message: Message): Promise<void> {}
}
