/**
 * @file models/dataModel.ts
 * @description 数据模型，管理游戏棋盘、方块数据和游戏记录
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseModel } from './baseModel';
import { EventBus } from '../core/eventBus';
import { BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, TETROMINO_SHAPES, TETROMINO_TYPES, TETROMINO_COLORS } from '../config/constants';
import { random } from '../utils/random';
import { deepClone } from '../utils/helpers';

export interface CellData {
  filled: boolean;
  color: string;
  garbage: boolean;
}

export interface PieceData {
  type: string;
  rotation: number;
  x: number;
  y: number;
}

export interface BoardData {
  cells: CellData[][];
  width: number;
  height: number;
}

export class DataModel extends BaseModel {
  private _board: CellData[][];
  private _currentPiece: PieceData | null;
  private _holdPiece: string | null;
  private _holdUsed: boolean;
  private _nextQueue: string[];
  private _bag: string[];
  private _pendingGarbage: number;

  constructor(id: string, eventBus?: EventBus) {
    super(id, eventBus);
    this._board = DataModel.createEmptyBoard();
    this._currentPiece = null;
    this._holdPiece = null;
    this._holdUsed = false;
    this._nextQueue = [];
    this._bag = [];
    this._pendingGarbage = 0;
    this._fillNextQueue();
  }

  static createEmptyBoard(): CellData[][] {
    const board: CellData[][] = [];
    for (let y = 0; y < BOARD_HEIGHT + HIDDEN_ROWS; y++) {
      const row: CellData[] = [];
      for (let x = 0; x < BOARD_WIDTH; x++) {
        row.push({ filled: false, color: '', garbage: false });
      }
      board.push(row);
    }
    return board;
  }

  private _fillNextQueue(): void {
    while (this._nextQueue.length < 6) {
      if (this._bag.length === 0) {
        this._bag = random.shuffle([...TETROMINO_TYPES]);
      }
      this._nextQueue.push(this._bag.pop()!);
    }
  }

  spawnPiece(): PieceData | null {
    const type = this._nextQueue.shift();
    if (!type) {
      return null;
    }
    this._fillNextQueue();
    const shape = TETROMINO_SHAPES[type][0];
    const piece: PieceData = {
      type,
      rotation: 0,
      x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
      y: 0,
    };
    if (!this.isValidPosition(piece)) {
      this._currentPiece = piece;
      return null;
    }
    this._currentPiece = piece;
    this._holdUsed = false;
    this.markDirty();
    return piece;
  }

  isValidPosition(piece: PieceData): boolean {
    const shape = TETROMINO_SHAPES[piece.type][piece.rotation];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (!shape[row][col]) {
          continue;
        }
        const bx = piece.x + col;
        const by = piece.y + row;
        if (bx < 0 || bx >= BOARD_WIDTH) {
          return false;
        }
        if (by >= BOARD_HEIGHT + HIDDEN_ROWS) {
          return false;
        }
        if (by >= 0 && this._board[by][bx].filled) {
          return false;
        }
      }
    }
    return true;
  }

  lockPiece(): number[] {
    if (!this._currentPiece) {
      return [];
    }
    const shape = TETROMINO_SHAPES[this._currentPiece.type][this._currentPiece.rotation];
    const color = TETROMINO_COLORS[this._currentPiece.type];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (!shape[row][col]) {
          continue;
        }
        const bx = this._currentPiece.x + col;
        const by = this._currentPiece.y + row;
        if (by >= 0 && by < BOARD_HEIGHT + HIDDEN_ROWS && bx >= 0 && bx < BOARD_WIDTH) {
          this._board[by][bx] = { filled: true, color, garbage: false };
        }
      }
    }
    const clearedLines = this._clearLines();
    this._currentPiece = null;
    this.markDirty();
    return clearedLines;
  }

  private _clearLines(): number[] {
    const cleared: number[] = [];
    for (let y = BOARD_HEIGHT + HIDDEN_ROWS - 1; y >= 0; y--) {
      if (this._board[y].every((cell) => cell.filled)) {
        cleared.push(y);
      }
    }
    for (const lineY of cleared.sort((a, b) => a - b)) {
      this._board.splice(lineY, 1);
      const newRow: CellData[] = [];
      for (let x = 0; x < BOARD_WIDTH; x++) {
        newRow.push({ filled: false, color: '', garbage: false });
      }
      this._board.unshift(newRow);
    }
    return cleared;
  }

  addGarbage(lines: number): void {
    this._pendingGarbage += lines;
  }

  applyGarbage(): void {
    if (this._pendingGarbage <= 0) {
      return;
    }
    const gap = random.nextInt(0, BOARD_WIDTH - 1);
    for (let i = 0; i < this._pendingGarbage; i++) {
      this._board.shift();
      const row: CellData[] = [];
      for (let x = 0; x < BOARD_WIDTH; x++) {
        row.push({ filled: true, color: '#555566', garbage: true });
      }
      row[gap] = { filled: false, color: '', garbage: false };
      this._board.push(row);
    }
    this._pendingGarbage = 0;
    this.markDirty();
  }

  cancelGarbage(lines: number): number {
    const canceled = Math.min(this._pendingGarbage, lines);
    this._pendingGarbage -= canceled;
    return canceled;
  }

  getGhostY(): number {
    if (!this._currentPiece) {
      return 0;
    }
    let ghostY = this._currentPiece.y;
    const testPiece = { ...this._currentPiece };
    while (true) {
      testPiece.y = ghostY + 1;
      if (!this.isValidPosition(testPiece)) {
        break;
      }
      ghostY++;
    }
    return ghostY;
  }

  holdPiece(): string | null {
    if (this._holdUsed) {
      return null;
    }
    const currentType = this._currentPiece?.type || null;
    if (this._holdPiece) {
      const heldType = this._holdPiece;
      this._holdPiece = currentType;
      const shape = TETROMINO_SHAPES[heldType][0];
      this._currentPiece = {
        type: heldType,
        rotation: 0,
        x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
        y: 0,
      };
    } else {
      this._holdPiece = currentType;
      this._currentPiece = null;
    }
    this._holdUsed = true;
    this.markDirty();
    return this._holdPiece;
  }

  reset(): void {
    this._board = DataModel.createEmptyBoard();
    this._currentPiece = null;
    this._holdPiece = null;
    this._holdUsed = false;
    this._nextQueue = [];
    this._bag = [];
    this._pendingGarbage = 0;
    this._fillNextQueue();
    this.markDirty();
  }

  get board(): CellData[][] {
    return this._board;
  }

  get currentPiece(): PieceData | null {
    return this._currentPiece;
  }

  set currentPiece(piece: PieceData | null) {
    this._currentPiece = piece;
    this.markDirty();
  }

  get holdPieceType(): string | null {
    return this._holdPiece;
  }

  get holdUsed(): boolean {
    return this._holdUsed;
  }

  get nextQueue(): string[] {
    return [...this._nextQueue];
  }

  get pendingGarbage(): number {
    return this._pendingGarbage;
  }

  serialize(): Record<string, unknown> {
    return {
      id: this._id,
      board: deepClone(this._board),
      currentPiece: this._currentPiece ? { ...this._currentPiece } : null,
      holdPiece: this._holdPiece,
      holdUsed: this._holdUsed,
      nextQueue: [...this._nextQueue],
      pendingGarbage: this._pendingGarbage,
    };
  }

  deserialize(data: Record<string, unknown>): void {
    this._board = deepClone(data.board as CellData[][]);
    this._currentPiece = data.currentPiece as PieceData | null;
    this._holdPiece = data.holdPiece as string | null;
    this._holdUsed = data.holdUsed as boolean;
    this._nextQueue = data.nextQueue as string[];
    this._pendingGarbage = data.pendingGarbage as number;
  }
}
