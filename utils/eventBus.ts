/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

type EventCallback = () => void;
const eventBus = {
  events: new Map<string, EventCallback[]>(),
  on(event: string, callback: EventCallback) {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event)!.push(callback);
    return () => this.off(event, callback);
  },
  off(event: string, callback: EventCallback) {
    const list = this.events.get(event);
    if (!list) return;
    this.events.set(event, list.filter(cb => cb !== callback));
  },
  emit(event: string) {
    this.events.get(event)?.forEach(cb => cb());
  }
};

export const AUTH_EXPIRE_EVENT = 'auth_expire';
export default eventBus;
