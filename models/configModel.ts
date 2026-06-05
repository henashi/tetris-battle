/**
 * @file models/configModel.ts
 * @description 配置模型，管理用户可修改的游戏配置
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseModel } from './baseModel';
import { EventBus } from '../core/eventBus';
import { settings, type GameSettings } from '../config/settings';
import { InputHandler, type KeyBinding } from '../core/inputHandler';

export interface UserConfig {
  playerName: string;
  theme: string;
  soundEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  ghostEnabled: boolean;
  holdEnabled: boolean;
  nextCount: number;
  keyBinding: KeyBinding;
}

const DEFAULT_KEY_BINDING: KeyBinding = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  rotateCW: 'ArrowUp',
  rotateCCW: 'KeyZ',
  softDrop: 'ArrowDown',
  hardDrop: 'Space',
  hold: 'KeyC',
  pause: 'Escape',
};

export class ConfigModel extends BaseModel {
  private _playerName: string;
  private _theme: string;
  private _soundEnabled: boolean;
  private _musicVolume: number;
  private _sfxVolume: number;
  private _ghostEnabled: boolean;
  private _holdEnabled: boolean;
  private _nextCount: number;
  private _keyBinding: KeyBinding;

  constructor(id: string, eventBus?: EventBus) {
    super(id, eventBus);
    const s = settings.settings;
    this._playerName = s.playerName;
    this._theme = s.theme;
    this._soundEnabled = s.soundEnabled;
    this._musicVolume = s.musicVolume;
    this._sfxVolume = s.sfxVolume;
    this._ghostEnabled = s.ghostEnabled;
    this._holdEnabled = s.holdEnabled;
    this._nextCount = s.nextCount;
    this._keyBinding = { ...DEFAULT_KEY_BINDING };
  }

  update(partial: Partial<UserConfig>): void {
    if (partial.playerName !== undefined) this._playerName = partial.playerName;
    if (partial.theme !== undefined) this._theme = partial.theme;
    if (partial.soundEnabled !== undefined) this._soundEnabled = partial.soundEnabled;
    if (partial.musicVolume !== undefined) this._musicVolume = partial.musicVolume;
    if (partial.sfxVolume !== undefined) this._sfxVolume = partial.sfxVolume;
    if (partial.ghostEnabled !== undefined) this._ghostEnabled = partial.ghostEnabled;
    if (partial.holdEnabled !== undefined) this._holdEnabled = partial.holdEnabled;
    if (partial.nextCount !== undefined) this._nextCount = partial.nextCount;
    if (partial.keyBinding !== undefined) this._keyBinding = { ...partial.keyBinding };
    this.applyToSettings();
    this.markDirty();
  }

  private applyToSettings(): void {
    settings.update({
      playerName: this._playerName,
      theme: this._theme,
      soundEnabled: this._soundEnabled,
      musicVolume: this._musicVolume,
      sfxVolume: this._sfxVolume,
      ghostEnabled: this._ghostEnabled,
      holdEnabled: this._holdEnabled,
      nextCount: this._nextCount,
    });
  }

  reset(): void {
    this._playerName = 'Player';
    this._theme = 'default';
    this._soundEnabled = true;
    this._musicVolume = 0.5;
    this._sfxVolume = 0.7;
    this._ghostEnabled = true;
    this._holdEnabled = true;
    this._nextCount = 5;
    this._keyBinding = { ...DEFAULT_KEY_BINDING };
    this.applyToSettings();
    this.markDirty();
  }

  get playerName(): string {
    return this._playerName;
  }

  get theme(): string {
    return this._theme;
  }

  get soundEnabled(): boolean {
    return this._soundEnabled;
  }

  get musicVolume(): number {
    return this._musicVolume;
  }

  get sfxVolume(): number {
    return this._sfxVolume;
  }

  get ghostEnabled(): boolean {
    return this._ghostEnabled;
  }

  get holdEnabled(): boolean {
    return this._holdEnabled;
  }

  get nextCount(): number {
    return this._nextCount;
  }

  get keyBinding(): KeyBinding {
    return { ...this._keyBinding };
  }

  serialize(): Record<string, unknown> {
    return {
      id: this._id,
      playerName: this._playerName,
      theme: this._theme,
      soundEnabled: this._soundEnabled,
      musicVolume: this._musicVolume,
      sfxVolume: this._sfxVolume,
      ghostEnabled: this._ghostEnabled,
      holdEnabled: this._holdEnabled,
      nextCount: this._nextCount,
      keyBinding: { ...this._keyBinding },
    };
  }

  deserialize(data: Record<string, unknown>): void {
    this._playerName = data.playerName as string;
    this._theme = data.theme as string;
    this._soundEnabled = data.soundEnabled as boolean;
    this._musicVolume = data.musicVolume as number;
    this._sfxVolume = data.sfxVolume as number;
    this._ghostEnabled = data.ghostEnabled as boolean;
    this._holdEnabled = data.holdEnabled as boolean;
    this._nextCount = data.nextCount as number;
    this._keyBinding = data.keyBinding as KeyBinding;
    this.applyToSettings();
  }
}
