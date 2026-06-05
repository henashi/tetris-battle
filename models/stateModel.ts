/**
 * @file models/stateModel.ts
 * @description 状态模型，管理游戏运行时的状态数据
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseModel } from './baseModel';
import { EventBus } from '../core/eventBus';
import { GAME_MODES, SCORE_TABLE } from '../config/constants';

export interface GameStateData {
  score: number;
  level: number;
  lines: number;
  combo: number;
  backToBack: boolean;
  gameMode: string;
  isPlaying: boolean;
  isPaused: boolean;
  elapsedTime: number;
  lastClearWasDifficult: boolean;
}

export class StateModel extends BaseModel {
  private _score: number;
  private _level: number;
  private _lines: number;
  private _combo: number;
  private _backToBack: boolean;
  private _gameMode: string;
  private _isPlaying: boolean;
  private _isPaused: boolean;
  private _elapsedTime: number;
  private _lastClearWasDifficult: boolean;

  constructor(id: string, eventBus?: EventBus) {
    super(id, eventBus);
    this._score = 0;
    this._level = 1;
    this._lines = 0;
    this._combo = -1;
    this._backToBack = false;
    this._gameMode = GAME_MODES.CLASSIC;
    this._isPlaying = false;
    this._isPaused = false;
    this._elapsedTime = 0;
    this._lastClearWasDifficult = false;
  }

  addScore(action: string, count: number = 1): number {
    let points = 0;
    const isDifficult = action === 'TETRIS' || action.startsWith('T_SPIN');
    if (SCORE_TABLE[action] !== undefined) {
      points = SCORE_TABLE[action] * this._level;
    }
    if (this._backToBack && isDifficult) {
      points = Math.floor(points * SCORE_TABLE.BACK_TO_BACK_MULTIPLIER);
    }
    this._backToBack = isDifficult;
    this._combo++;
    if (this._combo > 0) {
      points += SCORE_TABLE.COMBO_BONUS * this._combo * this._level;
    }
    this._score += points;
    this.markDirty();
    return points;
  }

  addLines(count: number): void {
    this._lines += count;
    const newLevel = Math.floor(this._lines / 10) + 1;
    if (newLevel > this._level) {
      this._level = newLevel;
    }
    this.markDirty();
  }

  resetCombo(): void {
    this._combo = -1;
  }

  addSoftDropScore(cells: number): void {
    this._score += SCORE_TABLE.SOFT_DROP * cells;
  }

  addHardDropScore(cells: number): void {
    this._score += SCORE_TABLE.HARD_DROP * cells;
  }

  reset(mode?: string): void {
    this._score = 0;
    this._level = 1;
    this._lines = 0;
    this._combo = -1;
    this._backToBack = false;
    this._gameMode = mode || GAME_MODES.CLASSIC;
    this._isPlaying = false;
    this._isPaused = false;
    this._elapsedTime = 0;
    this._lastClearWasDifficult = false;
    this.markDirty();
  }

  get score(): number {
    return this._score;
  }

  get level(): number {
    return this._level;
  }

  get lines(): number {
    return this._lines;
  }

  get combo(): number {
    return this._combo;
  }

  get backToBack(): boolean {
    return this._backToBack;
  }

  get gameMode(): string {
    return this._gameMode;
  }

  set gameMode(mode: string) {
    this._gameMode = mode;
  }

  get isPlaying(): boolean {
    return this._isPlaying;
  }

  set isPlaying(value: boolean) {
    this._isPlaying = value;
  }

  get isPaused(): boolean {
    return this._isPaused;
  }

  set isPaused(value: boolean) {
    this._isPaused = value;
  }

  get elapsedTime(): number {
    return this._elapsedTime;
  }

  set elapsedTime(value: number) {
    this._elapsedTime = value;
  }

  serialize(): Record<string, unknown> {
    return {
      id: this._id,
      score: this._score,
      level: this._level,
      lines: this._lines,
      combo: this._combo,
      backToBack: this._backToBack,
      gameMode: this._gameMode,
      isPlaying: this._isPlaying,
      isPaused: this._isPaused,
      elapsedTime: this._elapsedTime,
    };
  }

  deserialize(data: Record<string, unknown>): void {
    this._score = data.score as number;
    this._level = data.level as number;
    this._lines = data.lines as number;
    this._combo = data.combo as number;
    this._backToBack = data.backToBack as boolean;
    this._gameMode = data.gameMode as string;
    this._isPlaying = data.isPlaying as boolean;
    this._isPaused = data.isPaused as boolean;
    this._elapsedTime = data.elapsedTime as number;
  }
}
