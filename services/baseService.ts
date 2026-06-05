/**
 * @file services/baseService.ts
 * @description 基础服务类，提供服务的通用生命周期管理
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { EventBus } from '../core/eventBus';

export abstract class BaseService {
  protected _eventBus: EventBus;
  protected _initialized: boolean;
  protected _name: string;

  constructor(name: string, eventBus: EventBus) {
    this._name = name;
    this._eventBus = eventBus;
    this._initialized = false;
  }

  async init(): Promise<void> {
    if (this._initialized) {
      logger.warn(`Service "${this._name}" already initialized`);
      return;
    }
    await this.onInit();
    this._initialized = true;
    logger.info(`Service "${this._name}" initialized`);
  }

  async destroy(): Promise<void> {
    if (!this._initialized) {
      return;
    }
    await this.onDestroy();
    this._initialized = false;
    logger.info(`Service "${this._name}" destroyed`);
  }

  protected abstract onInit(): Promise<void>;
  protected abstract onDestroy(): Promise<void>;

  get name(): string {
    return this._name;
  }

  get isInitialized(): boolean {
    return this._initialized;
  }
}
