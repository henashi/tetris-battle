/**
 * @file tests/testServices.ts
 * @description 服务单元测试，测试数据服务和状态服务
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { DataService, type HighScoreEntry } from '../services/dataService';
import { EventBus } from '../core/eventBus';
import { GAME_MODES, STORAGE_KEYS } from '../config/constants';

describe('DataService', () => {
  let dataService: DataService;
  let eventBus: EventBus;

  beforeEach(async () => {
    eventBus = new EventBus();
    dataService = new DataService(eventBus);
    localStorage.clear();
    await dataService.init();
  });

  it('should initialize with empty high scores', () => {
    const scores = dataService.getHighScores();
    expect(scores).toEqual([]);
  });

  it('should add high score', () => {
    const entry = dataService.addHighScore({
      playerName: 'Player1',
      score: 1000,
      level: 5,
      lines: 30,
      gameMode: GAME_MODES.CLASSIC,
    });
    expect(entry.score).toBe(1000);
    expect(entry.playerName).toBe('Player1');
    const scores = dataService.getHighScores();
    expect(scores.length).toBe(1);
  });

  it('should sort high scores by score descending', () => {
    dataService.addHighScore({ playerName: 'P1', score: 500, level: 3, lines: 10, gameMode: GAME_MODES.CLASSIC });
    dataService.addHighScore({ playerName: 'P2', score: 2000, level: 8, lines: 50, gameMode: GAME_MODES.CLASSIC });
    dataService.addHighScore({ playerName: 'P3', score: 1000, level: 5, lines: 30, gameMode: GAME_MODES.CLASSIC });
    const scores = dataService.getHighScores();
    expect(scores[0].score).toBe(2000);
    expect(scores[1].score).toBe(1000);
    expect(scores[2].score).toBe(500);
  });

  it('should limit high scores to 20 entries', () => {
    for (let i = 0; i < 25; i++) {
      dataService.addHighScore({
        playerName: `P${i}`,
        score: i * 100,
        level: 1,
        lines: 0,
        gameMode: GAME_MODES.CLASSIC,
      });
    }
    const scores = dataService.getHighScores();
    expect(scores.length).toBe(20);
  });

  it('should filter high scores by game mode', () => {
    dataService.addHighScore({ playerName: 'P1', score: 1000, level: 5, lines: 30, gameMode: GAME_MODES.CLASSIC });
    dataService.addHighScore({ playerName: 'P2', score: 2000, level: 8, lines: 50, gameMode: GAME_MODES.SPRINT });
    const classicScores = dataService.getHighScores(GAME_MODES.CLASSIC);
    expect(classicScores.length).toBe(1);
    expect(classicScores[0].gameMode).toBe(GAME_MODES.CLASSIC);
  });

  it('should record and end replay', () => {
    const replayId = dataService.startReplay('Player1', GAME_MODES.CLASSIC);
    expect(dataService.isRecording).toBe(true);
    dataService.recordFrame('move_left');
    dataService.recordFrame('rotate');
    dataService.endReplay(5000, 10, 50);
    expect(dataService.isRecording).toBe(false);
    const replays = dataService.getReplays();
    expect(replays.length).toBe(1);
    expect(replays[0].score).toBe(5000);
  });

  it('should update player stats', () => {
    dataService.updateStats(GAME_MODES.CLASSIC, 5000, 10, 50, 5, 3, 1);
    const stats = dataService.stats;
    expect(stats.totalGames).toBe(1);
    expect(stats.totalScore).toBe(5000);
    expect(stats.bestScore).toBe(5000);
    expect(stats.tetrises).toBe(3);
    expect(stats.maxCombo).toBe(5);
  });

  it('should persist data to localStorage', () => {
    dataService.addHighScore({ playerName: 'P1', score: 1000, level: 5, lines: 30, gameMode: GAME_MODES.CLASSIC });
    dataService.saveAll();
    const stored = localStorage.getItem(`tetris_battle_${STORAGE_KEYS.HIGH_SCORES}`);
    expect(stored).not.toBeNull();
  });
});
