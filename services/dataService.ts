/**
 * @file services/dataService.ts
 * @description 数据服务，管理排行榜、回放和统计数据的持久化
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseService } from './baseService';
import { EventBus } from '../core/eventBus';
import { storage } from '../utils/storage';
import { logger } from '../utils/logger';
import { STORAGE_KEYS, GAME_MODES } from '../config/constants';
import { generateId } from '../utils/helpers';

export interface HighScoreEntry {
  id: string;
  playerName: string;
  score: number;
  level: number;
  lines: number;
  gameMode: string;
  date: string;
}

export interface ReplayFrame {
  action: string;
  timestamp: number;
  data?: unknown;
}

export interface ReplayData {
  id: string;
  playerName: string;
  gameMode: string;
  score: number;
  level: number;
  lines: number;
  date: string;
  frames: ReplayFrame[];
}

export interface PlayerStats {
  totalGames: number;
  totalLines: number;
  totalScore: number;
  bestScore: number;
  bestLevel: number;
  tetrises: number;
  tSpins: number;
  maxCombo: number;
  gamesByMode: Record<string, number>;
}

export class DataService extends BaseService {
  private _highScores: HighScoreEntry[];
  private _replays: ReplayData[];
  private _stats: PlayerStats;
  private _currentReplay: ReplayData | null;
  private _replayFrameIndex: number;

  constructor(eventBus: EventBus) {
    super('DataService', eventBus);
    this._highScores = [];
    this._replays = [];
    this._stats = DataService.createDefaultStats();
    this._currentReplay = null;
    this._replayFrameIndex = 0;
  }

  static createDefaultStats(): PlayerStats {
    return {
      totalGames: 0,
      totalLines: 0,
      totalScore: 0,
      bestScore: 0,
      bestLevel: 0,
      tetrises: 0,
      tSpins: 0,
      maxCombo: 0,
      gamesByMode: {},
    };
  }

  protected async onInit(): Promise<void> {
    this._loadHighScores();
    this._loadReplays();
    this._loadStats();
  }

  protected async onDestroy(): Promise<void> {
    this.saveAll();
  }

  private _loadHighScores(): void {
    const data = storage.get<HighScoreEntry[]>(STORAGE_KEYS.HIGH_SCORES, []);
    this._highScores = data || [];
  }

  private _loadReplays(): void {
    const data = storage.get<ReplayData[]>(STORAGE_KEYS.REPLAYS, []);
    this._replays = data || [];
  }

  private _loadStats(): void {
    const data = storage.get<PlayerStats>(STORAGE_KEYS.STATS, null);
    this._stats = data || DataService.createDefaultStats();
  }

  saveAll(): void {
    storage.set(STORAGE_KEYS.HIGH_SCORES, this._highScores);
    storage.set(STORAGE_KEYS.REPLAYS, this._replays);
    storage.set(STORAGE_KEYS.STATS, this._stats);
  }

  addHighScore(entry: Omit<HighScoreEntry, 'id' | 'date'>): HighScoreEntry {
    const newEntry: HighScoreEntry = {
      ...entry,
      id: generateId(),
      date: new Date().toISOString(),
    };
    this._highScores.push(newEntry);
    this._highScores.sort((a, b) => b.score - a.score);
    this._highScores = this._highScores.slice(0, 20);
    storage.set(STORAGE_KEYS.HIGH_SCORES, this._highScores);
    logger.info(`New high score: ${newEntry.score}`);
    return newEntry;
  }

  getHighScores(mode?: string): HighScoreEntry[] {
    if (mode) {
      return this._highScores.filter((e) => e.gameMode === mode);
    }
    return [...this._highScores];
  }

  startReplay(playerName: string, gameMode: string): string {
    const id = generateId();
    this._currentReplay = {
      id,
      playerName,
      gameMode,
      score: 0,
      level: 1,
      lines: 0,
      date: new Date().toISOString(),
      frames: [],
    };
    this._replayFrameIndex = 0;
    return id;
  }

  recordFrame(action: string, data?: unknown): void {
    if (!this._currentReplay) {
      return;
    }
    this._currentReplay.frames.push({
      action,
      timestamp: performance.now(),
      data,
    });
  }

  endReplay(score: number, level: number, lines: number): void {
    if (!this._currentReplay) {
      return;
    }
    this._currentReplay.score = score;
    this._currentReplay.level = level;
    this._currentReplay.lines = lines;
    if (this._replays.length >= 10) {
      this._replays.shift();
    }
    this._replays.push(this._currentReplay);
    storage.set(STORAGE_KEYS.REPLAYS, this._replays);
    this._currentReplay = null;
  }

  getReplays(): ReplayData[] {
    return [...this._replays];
  }

  getReplay(id: string): ReplayData | null {
    return this._replays.find((r) => r.id === id) || null;
  }

  loadReplayForPlayback(id: string): boolean {
    const replay = this.getReplay(id);
    if (!replay) {
      return false;
    }
    this._currentReplay = replay;
    this._replayFrameIndex = 0;
    return true;
  }

  getNextReplayFrame(): ReplayFrame | null {
    if (!this._currentReplay || this._replayFrameIndex >= this._currentReplay.frames.length) {
      return null;
    }
    return this._currentReplay.frames[this._replayFrameIndex++];
  }

  updateStats(gameMode: string, score: number, level: number, lines: number, combo: number, tetrises: number, tSpins: number): void {
    this._stats.totalGames++;
    this._stats.totalLines += lines;
    this._stats.totalScore += score;
    if (score > this._stats.bestScore) {
      this._stats.bestScore = score;
    }
    if (level > this._stats.bestLevel) {
      this._stats.bestLevel = level;
    }
    this._stats.tetrises += tetrises;
    this._stats.tSpins += tSpins;
    if (combo > this._stats.maxCombo) {
      this._stats.maxCombo = combo;
    }
    if (!this._stats.gamesByMode[gameMode]) {
      this._stats.gamesByMode[gameMode] = 0;
    }
    this._stats.gamesByMode[gameMode]++;
    storage.set(STORAGE_KEYS.STATS, this._stats);
  }

  get stats(): PlayerStats {
    return { ...this._stats };
  }

  get isRecording(): boolean {
    return this._currentReplay !== null;
  }
}
