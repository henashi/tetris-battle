/**
 * @file core/stateMachine.ts
 * @description 状态机，管理应用状态和流程转换
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { EventBus } from './eventBus';

export interface StateTransition {
  from: string;
  to: string;
  action?: string;
}

export interface StateHandler {
  onEnter?: (data?: unknown) => void;
  onExit?: (data?: unknown) => void;
  onUpdate?: (deltaTime: number) => void;
}

export class StateMachine {
  private _currentState: string;
  private _states: Map<string, StateHandler>;
  private _transitions: Map<string, string>;
  private _history: string[];
  private _eventBus: EventBus;

  constructor(initialState: string, eventBus: EventBus) {
    this._currentState = initialState;
    this._states = new Map();
    this._transitions = new Map();
    this._history = [initialState];
    this._eventBus = eventBus;
  }

  addState(name: string, handler: StateHandler): void {
    this._states.set(name, handler);
  }

  addTransition(from: string, to: string, action?: string): void {
    const key = action ? `${from}:${action}` : from;
    this._transitions.set(key, to);
  }

  canTransition(to: string): boolean {
    const key = this._currentState;
    const directTarget = this._transitions.get(key);
    if (directTarget === to) {
      return true;
    }
    for (const [key, value] of this._transitions) {
      if (key.startsWith(this._currentState + ':') && value === to) {
        return true;
      }
    }
    return this._states.has(to);
  }

  transition(to: string, data?: unknown): boolean {
    if (!this._states.has(to)) {
      logger.warn(`State "${to}" does not exist`);
      return false;
    }
    const fromState = this._currentState;
    const fromHandler = this._states.get(fromState);
    if (fromHandler?.onExit) {
      try {
        fromHandler.onExit(data);
      } catch (error) {
        logger.error(`Error in onExit for state "${fromState}"`, error);
      }
    }
    this._currentState = to;
    this._history.push(to);
    if (this._history.length > 50) {
      this._history.shift();
    }
    const toHandler = this._states.get(to);
    if (toHandler?.onEnter) {
      try {
        toHandler.onEnter(data);
      } catch (error) {
        logger.error(`Error in onEnter for state "${to}"`, error);
      }
    }
    this._eventBus.emit('state:change', { from: fromState, to, data });
    logger.info(`State transition: ${fromState} -> ${to}`);
    return true;
  }

  update(deltaTime: number): void {
    const handler = this._states.get(this._currentState);
    if (handler?.onUpdate) {
      handler.onUpdate(deltaTime);
    }
  }

  get currentState(): string {
    return this._currentState;
  }

  get history(): string[] {
    return [...this._history];
  }

  get previousState(): string | null {
    if (this._history.length < 2) {
      return null;
    }
    return this._history[this._history.length - 2];
  }
}
