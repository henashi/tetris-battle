/**
 * @file core/inputHandler.ts
 * @description 输入处理器，处理用户键盘交互和DAS/ARR
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { EventBus } from './eventBus';
import { DAS_DELAY, DAS_REPEAT } from '../config/constants';

export interface KeyBinding {
  left: string;
  right: string;
  rotateCW: string;
  rotateCCW: string;
  softDrop: string;
  hardDrop: string;
  hold: string;
  pause: string;
}

const DEFAULT_BINDING: KeyBinding = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  rotateCW: 'ArrowUp',
  rotateCCW: 'KeyZ',
  softDrop: 'ArrowDown',
  hardDrop: 'Space',
  hold: 'KeyC',
  pause: 'Escape',
};

interface KeyState {
  pressed: boolean;
  timestamp: number;
  dasTriggered: boolean;
}

export class InputHandler {
  private _binding: KeyBinding;
  private _keyStates: Map<string, KeyState>;
  private _eventBus: EventBus;
  private _dasDelay: number;
  private _dasRepeat: number;
  private _enabled: boolean;

  constructor(eventBus: EventBus, binding?: Partial<KeyBinding>) {
    this._binding = { ...DEFAULT_BINDING, ...binding };
    this._keyStates = new Map();
    this._eventBus = eventBus;
    this._dasDelay = DAS_DELAY;
    this._dasRepeat = DAS_REPEAT;
    this._enabled = true;
    this._bindEvents();
  }

  private _bindEvents(): void {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (!this._enabled) {
      return;
    }
    const code = e.code;
    if (!this._keyStates.has(code) || !this._keyStates.get(code)!.pressed) {
      this._keyStates.set(code, {
        pressed: true,
        timestamp: performance.now(),
        dasTriggered: false,
      });
      const action = this._getAction(code);
      if (action) {
        e.preventDefault();
        this._eventBus.emit('input:keydown', { action, code });
      }
    }
  };

  private _onKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    this._keyStates.delete(code);
    const action = this._getAction(code);
    if (action) {
      e.preventDefault();
      this._eventBus.emit('input:keyup', { action, code });
    }
  };

  private _onBlur = (): void => {
    this._keyStates.clear();
  };

  private _getAction(code: string): string | null {
    const b = this._binding;
    if (code === b.left) return 'left';
    if (code === b.right) return 'right';
    if (code === b.rotateCW) return 'rotateCW';
    if (code === b.rotateCCW) return 'rotateCCW';
    if (code === b.softDrop) return 'softDrop';
    if (code === b.hardDrop) return 'hardDrop';
    if (code === b.hold) return 'hold';
    if (code === b.pause) return 'pause';
    return null;
  }

  update(): void {
    if (!this._enabled) {
      return;
    }
    const now = performance.now();
    this._keyStates.forEach((state, code) => {
      if (!state.pressed) {
        return;
      }
      const held = now - state.timestamp;
      const action = this._getAction(code);
      if (!action) {
        return;
      }
      if (action === 'left' || action === 'right' || action === 'softDrop') {
        if (!state.dasTriggered && held >= this._dasDelay) {
          state.dasTriggered = true;
          state.timestamp = now;
          this._eventBus.emit('input:keydown', { action, code, das: true });
        } else if (state.dasTriggered && held >= this._dasRepeat) {
          state.timestamp = now;
          this._eventBus.emit('input:keydown', { action, code, das: true });
        }
      }
    });
  }

  isPressed(action: string): boolean {
    const code = this._getActionCode(action);
    if (!code) {
      return false;
    }
    return this._keyStates.has(code) && this._keyStates.get(code)!.pressed;
  }

  private _getActionCode(action: string): string | null {
    const b = this._binding;
    const map: Record<string, string> = {
      left: b.left,
      right: b.right,
      rotateCW: b.rotateCW,
      rotateCCW: b.rotateCCW,
      softDrop: b.softDrop,
      hardDrop: b.hardDrop,
      hold: b.hold,
      pause: b.pause,
    };
    return map[action] || null;
  }

  setBinding(binding: Partial<KeyBinding>): void {
    Object.assign(this._binding, binding);
  }

  enable(): void {
    this._enabled = true;
  }

  disable(): void {
    this._enabled = false;
    this._keyStates.clear();
  }

  destroy(): void {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this._keyStates.clear();
    logger.info('InputHandler destroyed');
  }

  get binding(): KeyBinding {
    return { ...this._binding };
  }

  get enabled(): boolean {
    return this._enabled;
  }
}
