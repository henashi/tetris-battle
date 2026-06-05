/**
 * @file tests/testModels.ts
 * @description 模型单元测试，测试数据模型、状态模型和配置模型
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { DataModel } from '../models/dataModel';
import { StateModel } from '../models/stateModel';
import { ConfigModel } from '../models/configModel';
import { EventBus } from '../core/eventBus';
import { BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, TETROMINO_TYPES, GAME_MODES } from '../config/constants';

describe('DataModel', () => {
  let dataModel: DataModel;
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
    dataModel = new DataModel('test_data', eventBus);
  });

  it('should create an empty board', () => {
    const board = dataModel.board;
    expect(board.length).toBe(BOARD_HEIGHT + HIDDEN_ROWS);
    expect(board[0].length).toBe(BOARD_WIDTH);
    for (const row of board) {
      for (const cell of row) {
        expect(cell.filled).toBe(false);
      }
    }
  });

  it('should spawn a piece', () => {
    const piece = dataModel.spawnPiece();
    expect(piece).not.toBeNull();
    expect(piece!.type).toBeDefined();
    expect(TETROMINO_TYPES).toContain(piece!.type);
  });

  it('should validate piece positions', () => {
    const piece = dataModel.spawnPiece();
    expect(piece).not.toBeNull();
    expect(dataModel.isValidPosition(piece!)).toBe(true);
  });

  it('should detect invalid positions', () => {
    const piece = dataModel.spawnPiece();
    if (piece) {
      const invalidPiece = { ...piece, x: -5 };
      expect(dataModel.isValidPosition(invalidPiece)).toBe(false);
    }
  });

  it('should lock a piece and fill cells', () => {
    const piece = dataModel.spawnPiece();
    if (piece) {
      piece.y = BOARD_HEIGHT + HIDDEN_ROWS - 3;
      dataModel.currentPiece = piece;
      dataModel.lockPiece();
      let hasFilled = false;
      for (const row of dataModel.board) {
        for (const cell of row) {
          if (cell.filled) {
            hasFilled = true;
            break;
          }
        }
        if (hasFilled) break;
      }
      expect(hasFilled).toBe(true);
    }
  });

  it('should have next queue with pieces', () => {
    const queue = dataModel.nextQueue;
    expect(queue.length).toBeGreaterThanOrEqual(5);
  });

  it('should hold a piece', () => {
    const piece = dataModel.spawnPiece();
    if (piece) {
      const result = dataModel.holdPiece();
      expect(result).not.toBeNull();
      expect(dataModel.holdUsed).toBe(true);
    }
  });

  it('should not allow double hold', () => {
    dataModel.spawnPiece();
    dataModel.holdPiece();
    const result = dataModel.holdPiece();
    expect(result).toBeNull();
  });

  it('should add and apply garbage', () => {
    dataModel.addGarbage(3);
    expect(dataModel.pendingGarbage).toBe(3);
    dataModel.applyGarbage();
    expect(dataModel.pendingGarbage).toBe(0);
    const bottomRow = dataModel.board[dataModel.board.length - 1];
    const garbageCells = bottomRow.filter((c) => c.garbage);
    expect(garbageCells.length).toBeGreaterThan(0);
  });

  it('should serialize and deserialize', () => {
    dataModel.spawnPiece();
    const serialized = dataModel.serialize();
    const newModel = new DataModel('test2', eventBus);
    newModel.deserialize(serialized);
    expect(newModel.nextQueue).toEqual(dataModel.nextQueue);
  });

  it('should reset properly', () => {
    dataModel.spawnPiece();
    dataModel.addGarbage(5);
    dataModel.reset();
    expect(dataModel.currentPiece).toBeNull();
    expect(dataModel.pendingGarbage).toBe(0);
    expect(dataModel.holdPieceType).toBeNull();
  });
});

describe('StateModel', () => {
  let stateModel: StateModel;
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
    stateModel = new StateModel('test_state', eventBus);
  });

  it('should initialize with default values', () => {
    expect(stateModel.score).toBe(0);
    expect(stateModel.level).toBe(1);
    expect(stateModel.lines).toBe(0);
    expect(stateModel.combo).toBe(-1);
  });

  it('should add score for single line clear', () => {
    const points = stateModel.addScore('SINGLE');
    expect(points).toBe(100);
    expect(stateModel.score).toBe(100);
  });

  it('should add score for tetris', () => {
    const points = stateModel.addScore('TETRIS');
    expect(points).toBe(800);
    expect(stateModel.score).toBe(800);
  });

  it('should track combo', () => {
    stateModel.addScore('SINGLE');
    expect(stateModel.combo).toBe(0);
    stateModel.addScore('DOUBLE');
    expect(stateModel.combo).toBe(1);
  });

  it('should reset combo', () => {
    stateModel.addScore('SINGLE');
    stateModel.addScore('DOUBLE');
    stateModel.resetCombo();
    expect(stateModel.combo).toBe(-1);
  });

  it('should level up after 10 lines', () => {
    stateModel.addLines(10);
    expect(stateModel.level).toBe(2);
  });

  it('should add soft/hard drop score', () => {
    stateModel.addSoftDropScore(5);
    expect(stateModel.score).toBe(5);
    stateModel.addHardDropScore(10);
    expect(stateModel.score).toBe(25);
  });

  it('should reset properly', () => {
    stateModel.addScore('TETRIS');
    stateModel.addLines(20);
    stateModel.reset();
    expect(stateModel.score).toBe(0);
    expect(stateModel.level).toBe(1);
    expect(stateModel.lines).toBe(0);
  });

  it('should serialize and deserialize', () => {
    stateModel.addScore('DOUBLE');
    stateModel.addLines(5);
    const serialized = stateModel.serialize();
    const newModel = new StateModel('test2', eventBus);
    newModel.deserialize(serialized);
    expect(newModel.score).toBe(stateModel.score);
    expect(newModel.lines).toBe(stateModel.lines);
  });
});

describe('ConfigModel', () => {
  let configModel: ConfigModel;
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
    configModel = new ConfigModel('test_config', eventBus);
  });

  it('should have default values', () => {
    expect(configModel.soundEnabled).toBe(true);
    expect(configModel.ghostEnabled).toBe(true);
    expect(configModel.theme).toBe('default');
  });

  it('should update config', () => {
    configModel.update({ soundEnabled: false, theme: 'neon' });
    expect(configModel.soundEnabled).toBe(false);
    expect(configModel.theme).toBe('neon');
  });

  it('should reset to defaults', () => {
    configModel.update({ soundEnabled: false, musicVolume: 0 });
    configModel.reset();
    expect(configModel.soundEnabled).toBe(true);
    expect(configModel.musicVolume).toBe(0.5);
  });

  it('should serialize and deserialize', () => {
    configModel.update({ playerName: 'TestPlayer', theme: 'retro' });
    const serialized = configModel.serialize();
    const newModel = new ConfigModel('test2', eventBus);
    newModel.deserialize(serialized);
    expect(newModel.playerName).toBe('TestPlayer');
    expect(newModel.theme).toBe('retro');
  });
});
