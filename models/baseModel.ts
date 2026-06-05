/**
 * @file models/baseModel.ts
 * @description 基础模型类，提供数据模型的通用功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { EventBus } from '../core/eventBus';

export abstract class BaseModel {
  protected _id: string;
  protected _eventBus: EventBus | null;
  protected _dirty: boolean;

  constructor(id: string, eventBus?: EventBus) {
    this._id = id;
    this._eventBus = eventBus || null;
    this._dirty = false;
  }

  get id(): string {
    return this._id;
  }

  get isDirty(): boolean {
    return this._dirty;
  }

  protected markDirty(): void {
    this._dirty = true;
  }

  protected emitChange(event: string, data?: Record<string, unknown>): void {
    this._dirty = false;
    if (this._eventBus) {
      this._eventBus.emit(event, { modelId: this._id, ...(data || {}) });
    }
  }

  abstract serialize(): Record<string, unknown>;
  abstract deserialize(data: Record<string, unknown>): void;

  clone(): this {
    const data = this.serialize();
    const Constructor = this.constructor as new (id: string, eventBus?: EventBus) => this;
    const instance = new Constructor(this._id, this._eventBus || undefined);
    instance.deserialize(data);
    return instance;
  }

  toJSON(): Record<string, unknown> {
    return this.serialize();
  }

  toString(): string {
    return `${this.constructor.name}(id=${this._id})`;
  }
}
