/**
 * @file core/timer.ts
 * @description 定时器类，管理计时和动画帧
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';

export type TimerCallback = (deltaTime: number) => void;

interface TimerEntry {
  id: string;
  interval: number;
  elapsed: number;
  callback: TimerCallback;
  repeat: boolean;
  active: boolean;
}

export class Timer {
  private _entries: Map<string, TimerEntry>;
  private _lastTime: number;
  private _frameId: number | null;
  private _running: boolean;
  private _onFrame: TimerCallback | null;

  constructor() {
    this._entries = new Map();
    this._lastTime = 0;
    this._frameId = null;
    this._running = false;
    this._onFrame = null;
  }

  setTimeout(id: string, delay: number, callback: TimerCallback): string {
    this._entries.set(id, {
      id,
      interval: delay,
      elapsed: 0,
      callback,
      repeat: false,
      active: true,
    });
    return id;
  }

  setInterval(id: string, interval: number, callback: TimerCallback): string {
    this._entries.set(id, {
      id,
      interval,
      elapsed: 0,
      callback,
      repeat: true,
      active: true,
    });
    return id;
  }

  clear(id: string): void {
    this._entries.delete(id);
  }

  clearAll(): void {
    this._entries.clear();
  }

  pause(id: string): void {
    const entry = this._entries.get(id);
    if (entry) {
      entry.active = false;
    }
  }

  resume(id: string): void {
    const entry = this._entries.get(id);
    if (entry) {
      entry.active = true;
    }
  }

  setOnFrame(callback: TimerCallback): void {
    this._onFrame = callback;
  }

  start(): void {
    if (this._running) {
      return;
    }
    this._running = true;
    this._lastTime = performance.now();
    this._tick(this._lastTime);
    logger.info('Timer started');
  }

  stop(): void {
    this._running = false;
    if (this._frameId !== null) {
      cancelAnimationFrame(this._frameId);
      this._frameId = null;
    }
    logger.info('Timer stopped');
  }

  private _tick = (now: number): void => {
    if (!this._running) {
      return;
    }
    const deltaTime = now - this._lastTime;
    this._lastTime = now;
    if (this._onFrame) {
      this._onFrame(deltaTime);
    }
    const toRemove: string[] = [];
    this._entries.forEach((entry) => {
      if (!entry.active) {
        return;
      }
      entry.elapsed += deltaTime;
      if (entry.elapsed >= entry.interval) {
        try {
          entry.callback(deltaTime);
        } catch (error) {
          logger.error(`Timer callback error for "${entry.id}"`, error);
        }
        if (entry.repeat) {
          entry.elapsed -= entry.interval;
        } else {
          toRemove.push(entry.id);
        }
      }
    });
    toRemove.forEach((id) => this._entries.delete(id));
    this._frameId = requestAnimationFrame(this._tick);
  };

  get isRunning(): boolean {
    return this._running;
  }
}
