/**
 * @file utils/storage.ts
 * @description 本地存储工具，提供类型安全的本地存储操作
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from './logger';

export class Storage {
  private _prefix: string;

  constructor(prefix: string = 'tetris_battle_') {
    this._prefix = prefix;
  }

  private getKey(key: string): string {
    return `${this._prefix}${key}`;
  }

  get<T>(key: string, defaultValue: T | null = null): T | null {
    try {
      const raw = localStorage.getItem(this.getKey(key));
      if (raw === null) {
        return defaultValue;
      }
      return JSON.parse(raw) as T;
    } catch (error) {
      logger.error(`Storage.get failed for key "${key}"`, error);
      return defaultValue;
    }
  }

  set<T>(key: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(this.getKey(key), serialized);
      return true;
    } catch (error) {
      logger.error(`Storage.set failed for key "${key}"`, error);
      return false;
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.getKey(key));
    } catch (error) {
      logger.error(`Storage.remove failed for key "${key}"`, error);
    }
  }

  has(key: string): boolean {
    try {
      return localStorage.getItem(this.getKey(key)) !== null;
    } catch {
      return false;
    }
  }

  clear(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this._prefix)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (error) {
      logger.error('Storage.clear failed', error);
    }
  }

  getSize(): number {
    let size = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this._prefix)) {
          const v = localStorage.getItem(k);
          if (v) {
            size += k.length + v.length;
          }
        }
      }
    } catch {
      return 0;
    }
    return size;
  }
}

export const storage: Storage = new Storage();
export default storage;
