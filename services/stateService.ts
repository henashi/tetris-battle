/**
 * @file services/stateService.ts
 * @description 状态管理服务，管理游戏状态转换和全局状态协调
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { BaseService } from './baseService';
import { EventBus } from '../core/eventBus';
import { StateMachine } from '../core/stateMachine';
import { EVENT_NAMES, GAME_MODES } from '../config/constants';
import { logger } from '../utils/logger';

export class StateService extends BaseService {
  private _stateMachine: StateMachine;

  constructor(eventBus: EventBus, stateMachine: StateMachine) {
    super('StateService', eventBus);
    this._stateMachine = stateMachine;
  }

  protected async onInit(): Promise<void> {
    this._setupStateListeners();
  }

  protected async onDestroy(): Promise<void> {
    this._eventBus.removeAllListeners(EVENT_NAMES.GAME_OVER);
    this._eventBus.removeAllListeners(EVENT_NAMES.GAME_PAUSE);
    this._eventBus.removeAllListeners(EVENT_NAMES.GAME_RESUME);
  }

  private _setupStateListeners(): void {
    this._eventBus.on(EVENT_NAMES.GAME_OVER, () => {
      this._stateMachine.transition('gameover');
    });
    this._eventBus.on(EVENT_NAMES.GAME_PAUSE, () => {
      if (this._stateMachine.currentState === 'playing') {
        this._stateMachine.transition('paused');
      }
    });
    this._eventBus.on(EVENT_NAMES.GAME_RESUME, () => {
      if (this._stateMachine.currentState === 'paused') {
        this._stateMachine.transition('playing');
      }
    });
  }

  startClassicGame(): void {
    this._stateMachine.transition('playing');
    this._eventBus.emit('game:startMode', GAME_MODES.CLASSIC);
    logger.info('Starting classic game');
  }

  startSprintGame(): void {
    this._stateMachine.transition('playing');
    this._eventBus.emit('game:startMode', GAME_MODES.SPRINT);
    logger.info('Starting sprint game');
  }

  startBattleGame(): void {
    this._stateMachine.transition('battle');
    this._eventBus.emit('game:startMode', GAME_MODES.BATTLE);
    logger.info('Starting battle game');
  }

  startMarathonGame(): void {
    this._stateMachine.transition('playing');
    this._eventBus.emit('game:startMode', GAME_MODES.MARATHON);
    logger.info('Starting marathon game');
  }

  startReplay(replayId: string): void {
    this._stateMachine.transition('replay');
    this._eventBus.emit(EVENT_NAMES.REPLAY_START, { replayId });
    logger.info(`Starting replay: ${replayId}`);
  }

  pauseGame(): void {
    if (this._stateMachine.currentState === 'playing' || this._stateMachine.currentState === 'battle') {
      this._stateMachine.transition('paused');
    }
  }

  resumeGame(): void {
    if (this._stateMachine.currentState === 'paused') {
      this._stateMachine.transition('playing');
    }
  }

  returnToMenu(): void {
    this._stateMachine.transition('menu');
    logger.info('Returning to menu');
  }

  get currentState(): string {
    return this._stateMachine.currentState;
  }

  isPlaying(): boolean {
    return this._stateMachine.currentState === 'playing' || this._stateMachine.currentState === 'battle';
  }

  isPaused(): boolean {
    return this._stateMachine.currentState === 'paused';
  }

  isGameOver(): boolean {
    return this._stateMachine.currentState === 'gameover';
  }

  isMenu(): boolean {
    return this._stateMachine.currentState === 'menu';
  }
}
