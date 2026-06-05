/**
 * @file core/eventBus.ts
 * @description 事件总线，实现模块间通信的发布/订阅模式
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';

export type EventCallback = (data?: unknown) => void;

interface EventListener {
  callback: EventCallback;
  once: boolean;
}

export class EventBus {
  private _listeners: Map<string, EventListener[]>;
  private _eventLog: boolean;

  constructor(eventLog: boolean = false) {
    this._listeners = new Map();
    this._eventLog = eventLog;
  }

  on(event: string, callback: EventCallback): () => void {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, []);
    }
    const listener: EventListener = { callback, once: false };
    this._listeners.get(event)!.push(listener);
    return () => this.off(event, callback);
  }

  once(event: string, callback: EventCallback): () => void {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, []);
    }
    const listener: EventListener = { callback, once: true };
    this._listeners.get(event)!.push(listener);
    return () => this.off(event, callback);
  }

  off(event: string, callback: EventCallback): void {
    const listeners = this._listeners.get(event);
    if (!listeners) {
      return;
    }
    const index = listeners.findIndex((l) => l.callback === callback);
    if (index !== -1) {
      listeners.splice(index, 1);
    }
    if (listeners.length === 0) {
      this._listeners.delete(event);
    }
  }

  emit(event: string, data?: unknown): void {
    if (this._eventLog) {
      logger.debug(`Event emitted: ${event}`, data);
    }
    const listeners = this._listeners.get(event);
    if (!listeners || listeners.length === 0) {
      return;
    }
    const toRemove: number[] = [];
    listeners.forEach((listener, index) => {
      try {
        listener.callback(data);
      } catch (error) {
        logger.error(`Error in event handler for "${event}"`, error);
      }
      if (listener.once) {
        toRemove.push(index);
      }
    });
    for (let i = toRemove.length - 1; i >= 0; i--) {
      listeners.splice(toRemove[i], 1);
    }
    if (listeners.length === 0) {
      this._listeners.delete(event);
    }
  }

  removeAllListeners(event?: string): void {
    if (event) {
      this._listeners.delete(event);
    } else {
      this._listeners.clear();
    }
  }

  listenerCount(event: string): number {
    return this._listeners.get(event)?.length ?? 0;
  }

  eventNames(): string[] {
    return Array.from(this._listeners.keys());
  }
}

export const eventBus: EventBus = new EventBus();
export default eventBus;
