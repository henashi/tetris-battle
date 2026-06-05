/**
 * @file services/businessService.ts
 * @description 业务逻辑服务，管理游戏核心玩法逻辑
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseService } from './baseService';
import { EventBus } from '../core/eventBus';
import { DataModel, type PieceData } from '../models/dataModel';
import { StateModel } from '../models/stateModel';
import { TETROMINO_SHAPES, LEVEL_SPEEDS, LOCK_DELAY, MAX_LOCK_RESETS, GARBAGE_TABLE, EVENT_NAMES, BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS } from '../config/constants';
import { logger } from '../utils/logger';

export class BusinessService extends BaseService {
  private _dataModel: DataModel;
  private _stateModel: StateModel;
  private _dropTimer: number;
  private _lockTimer: number;
  private _lockResets: number;
  private _isLocking: boolean;
  private _tetrisCount: number;
  private _tSpinCount: number;

  constructor(eventBus: EventBus, dataModel: DataModel, stateModel: StateModel) {
    super('BusinessService', eventBus);
    this._dataModel = dataModel;
    this._stateModel = stateModel;
    this._dropTimer = 0;
    this._lockTimer = 0;
    this._lockResets = 0;
    this._isLocking = false;
    this._tetrisCount = 0;
    this._tSpinCount = 0;
  }

  protected async onInit(): Promise<void> {
    this._setupInputHandlers();
  }

  protected async onDestroy(): Promise<void> {
    this._eventBus.removeAllListeners('input:keydown');
  }

  private _setupInputHandlers(): void {
    this._eventBus.on('input:keydown', (data) => {
      const d = data as { action: string; das?: boolean };
      if (!this._stateModel.isPlaying || this._stateModel.isPaused) {
        return;
      }
      switch (d.action) {
        case 'left':
          this.movePiece(-1, 0);
          break;
        case 'right':
          this.movePiece(1, 0);
          break;
        case 'rotateCW':
          this.rotatePiece(1);
          break;
        case 'rotateCCW':
          this.rotatePiece(-1);
          break;
        case 'softDrop':
          this.softDrop();
          break;
        case 'hardDrop':
          this.hardDrop();
          break;
        case 'hold':
          this.holdPiece();
          break;
      }
    });
  }

  startGame(mode: string): void {
    this._dataModel.reset();
    this._stateModel.reset(mode);
    this._stateModel.isPlaying = true;
    this._dropTimer = 0;
    this._lockTimer = 0;
    this._lockResets = 0;
    this._isLocking = false;
    this._tetrisCount = 0;
    this._tSpinCount = 0;
    this._dataModel.spawnPiece();
    this._eventBus.emit(EVENT_NAMES.GAME_START, { mode });
    logger.info(`Game started in ${mode} mode`);
  }

  update(deltaTime: number): void {
    if (!this._stateModel.isPlaying || this._stateModel.isPaused) {
      return;
    }
    this._stateModel.elapsedTime += deltaTime;
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return;
    }
    if (this._isLocking) {
      this._lockTimer += deltaTime;
      if (this._lockTimer >= LOCK_DELAY) {
        this._lockPiece();
      }
      return;
    }
    this._dropTimer += deltaTime;
    const speed = LEVEL_SPEEDS[Math.min(this._stateModel.level - 1, LEVEL_SPEEDS.length - 1)];
    if (this._dropTimer >= speed) {
      this._dropTimer -= speed;
      if (!this.movePiece(0, 1)) {
        this._startLocking();
      }
    }
  }

  movePiece(dx: number, dy: number): boolean {
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return false;
    }
    const newPiece: PieceData = { ...piece, x: piece.x + dx, y: piece.y + dy };
    if (this._dataModel.isValidPosition(newPiece)) {
      this._dataModel.currentPiece = newPiece;
      if (this._isLocking && dy === 0) {
        this._lockTimer = 0;
        this._lockResets++;
        if (this._lockResets >= MAX_LOCK_RESETS) {
          this._lockPiece();
          return true;
        }
      }
      if (dy === 0) {
        this._eventBus.emit(EVENT_NAMES.PIECE_MOVE, newPiece);
      }
      return true;
    }
    return false;
  }

  rotatePiece(direction: number): void {
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return;
    }
    const newRotation = ((piece.rotation + direction) % 4 + 4) % 4;
    const newPiece: PieceData = { ...piece, rotation: newRotation };
    const kicks = this._getWallKicks(piece.type, piece.rotation, newRotation);
    for (const [kx, ky] of kicks) {
      const testPiece: PieceData = { ...newPiece, x: newPiece.x + kx, y: newPiece.y + ky };
      if (this._dataModel.isValidPosition(testPiece)) {
        this._dataModel.currentPiece = testPiece;
        if (this._isLocking) {
          this._lockTimer = 0;
          this._lockResets++;
        }
        this._eventBus.emit(EVENT_NAMES.PIECE_ROTATE, testPiece);
        return;
      }
    }
  }

  private _getWallKicks(type: string, fromRot: number, toRot: number): [number, number][] {
    const basic: [number, number][] = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]];
    if (type === 'I') {
      return [[0, 0], [-2, 0], [2, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    }
    if (type === 'O') {
      return [[0, 0]];
    }
    return basic;
  }

  softDrop(): void {
    if (this.movePiece(0, 1)) {
      this._stateModel.addSoftDropScore(1);
      this._dropTimer = 0;
    }
  }

  hardDrop(): void {
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return;
    }
    let dropDistance = 0;
    while (this.movePiece(0, 1)) {
      dropDistance++;
    }
    this._stateModel.addHardDropScore(dropDistance);
    this._lockPiece();
  }

  holdPiece(): void {
    const result = this._dataModel.holdPiece();
    if (result === null) {
      return;
    }
    this._isLocking = false;
    this._lockTimer = 0;
    this._lockResets = 0;
    if (!this._dataModel.currentPiece) {
      this._dataModel.spawnPiece();
    }
    this._eventBus.emit(EVENT_NAMES.PIECE_HOLD, result);
  }

  private _startLocking(): void {
    this._isLocking = true;
    this._lockTimer = 0;
  }

  private _lockPiece(): void {
    const clearedLines = this._dataModel.lockPiece();
    this._isLocking = false;
    this._lockTimer = 0;
    this._lockResets = 0;
    if (clearedLines.length > 0) {
      this._handleLineClear(clearedLines.length);
    } else {
      this._stateModel.resetCombo();
      this._dataModel.applyGarbage();
    }
    this._eventBus.emit(EVENT_NAMES.PIECE_LOCK, { clearedLines });
    const newPiece = this._dataModel.spawnPiece();
    if (!newPiece) {
      this._gameOver();
    }
  }

  private _handleLineClear(count: number): void {
    let action = '';
    switch (count) {
      case 1: action = 'SINGLE'; break;
      case 2: action = 'DOUBLE'; break;
      case 3: action = 'TRIPLE'; break;
      case 4: action = 'TETRIS'; this._tetrisCount++; break;
      default: action = 'SINGLE'; break;
    }
    this._stateModel.addScore(action);
    this._stateModel.addLines(count);
    const garbageToSend = GARBAGE_TABLE[count] || 0;
    if (garbageToSend > 0) {
      const canceled = this._dataModel.cancelGarbage(garbageToSend);
      const remaining = garbageToSend - canceled;
      if (remaining > 0) {
        this._eventBus.emit(EVENT_NAMES.GARBAGE_SEND, { lines: remaining });
      }
    }
    this._eventBus.emit(EVENT_NAMES.LINES_CLEAR, { count, action });
    this._eventBus.emit(EVENT_NAMES.SCORE_UPDATE, this._stateModel.score);
    if (this._stateModel.combo > 0) {
      this._eventBus.emit(EVENT_NAMES.COMBO_UPDATE, this._stateModel.combo);
    }
  }

  private _gameOver(): void {
    this._stateModel.isPlaying = false;
    this._eventBus.emit(EVENT_NAMES.GAME_OVER, {
      score: this._stateModel.score,
      level: this._stateModel.level,
      lines: this._stateModel.lines,
    });
    logger.info(`Game over! Score: ${this._stateModel.score}`);
  }

  get dataModel(): DataModel {
    return this._dataModel;
  }

  get stateModel(): StateModel {
    return this._stateModel;
  }

  get tetrisCount(): number {
    return this._tetrisCount;
  }

  get tSpinCount(): number {
    return this._tSpinCount;
  }
}
