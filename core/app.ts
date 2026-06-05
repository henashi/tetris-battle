/**
 * @file core/app.ts
 * @description 应用主类，管理全局状态和主循环
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { EventBus } from './eventBus';
import { StateMachine } from './stateMachine';
import { Timer } from './timer';
import { InputHandler } from './inputHandler';
import { settings } from '../config/settings';
import { EVENT_NAMES, CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/constants';

export class App {
  private _canvas: HTMLCanvasElement;
  private _ctx: CanvasRenderingContext2D;
  private _eventBus: EventBus;
  private _stateMachine: StateMachine;
  private _timer: Timer;
  private _inputHandler: InputHandler;
  private _running: boolean;
  private _fps: number;
  private _frameCount: number;
  private _fpsTimer: number;
  private _currentFps: number;

  constructor() {
    const canvasEl = document.getElementById('gameCanvas') as HTMLCanvasElement | null;
    if (!canvasEl) {
      throw new Error('Canvas element #gameCanvas not found');
    }
    this._canvas = canvasEl;
    this._canvas.width = CANVAS_WIDTH;
    this._canvas.height = CANVAS_HEIGHT;
    const ctx = this._canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D rendering context');
    }
    this._ctx = ctx;
    this._eventBus = new EventBus(true);
    this._stateMachine = new StateMachine('menu', this._eventBus);
    this._timer = new Timer();
    this._inputHandler = new InputHandler(this._eventBus);
    this._running = false;
    this._fps = settings.get('fps');
    this._frameCount = 0;
    this._fpsTimer = 0;
    this._currentFps = 0;
    this._setupStates();
    this._setupEventListeners();
  }

  private _setupStates(): void {
    this._stateMachine.addState('menu', {
      onEnter: () => {
        logger.info('Entered menu state');
        this._eventBus.emit(EVENT_NAMES.STATE_CHANGE, 'menu');
      },
      onUpdate: (dt: number) => {
        this._updateMenu(dt);
      },
    });
    this._stateMachine.addState('playing', {
      onEnter: () => {
        logger.info('Entered playing state');
        this._eventBus.emit(EVENT_NAMES.GAME_START, null);
      },
      onUpdate: (dt: number) => {
        this._inputHandler.update();
        this._eventBus.emit('game:update', dt);
      },
    });
    this._stateMachine.addState('paused', {
      onEnter: () => {
        logger.info('Entered paused state');
        this._eventBus.emit(EVENT_NAMES.GAME_PAUSE, null);
      },
    });
    this._stateMachine.addState('gameover', {
      onEnter: () => {
        logger.info('Entered gameover state');
        this._eventBus.emit(EVENT_NAMES.GAME_OVER, null);
      },
    });
    this._stateMachine.addState('battle', {
      onEnter: () => {
        logger.info('Entered battle state');
        this._eventBus.emit(EVENT_NAMES.BATTLE_READY, null);
      },
      onUpdate: (dt: number) => {
        this._inputHandler.update();
        this._eventBus.emit('game:update', dt);
      },
    });
    this._stateMachine.addState('replay', {
      onEnter: () => {
        logger.info('Entered replay state');
        this._eventBus.emit(EVENT_NAMES.REPLAY_START, null);
      },
      onUpdate: (dt: number) => {
        this._eventBus.emit('replay:update', dt);
      },
    });
    this._stateMachine.addTransition('menu', 'playing', 'start');
    this._stateMachine.addTransition('menu', 'battle', 'battle');
    this._stateMachine.addTransition('menu', 'replay', 'replay');
    this._stateMachine.addTransition('playing', 'paused', 'pause');
    this._stateMachine.addTransition('playing', 'gameover', 'gameover');
    this._stateMachine.addTransition('playing', 'menu', 'quit');
    this._stateMachine.addTransition('paused', 'playing', 'resume');
    this._stateMachine.addTransition('paused', 'menu', 'quit');
    this._stateMachine.addTransition('gameover', 'menu', 'back');
    this._stateMachine.addTransition('battle', 'gameover', 'gameover');
    this._stateMachine.addTransition('battle', 'menu', 'quit');
    this._stateMachine.addTransition('replay', 'menu', 'stop');
  }

  private _setupEventListeners(): void {
    this._eventBus.on('input:keydown', (data) => {
      const d = data as { action: string };
      if (d.action === 'pause') {
        if (this._stateMachine.currentState === 'playing') {
          this._stateMachine.transition('paused');
        } else if (this._stateMachine.currentState === 'paused') {
          this._stateMachine.transition('playing');
        }
      }
    });
  }

  private _updateMenu(dt: number): void {
    this._frameCount++;
    this._fpsTimer += dt;
    if (this._fpsTimer >= 1000) {
      this._currentFps = this._frameCount;
      this._frameCount = 0;
      this._fpsTimer -= 1000;
    }
  }

  start(): void {
    if (this._running) {
      return;
    }
    this._running = true;
    this._timer.setOnFrame((dt: number) => {
      this._update(dt);
      this._render();
    });
    this._timer.start();
    logger.info('App started');
  }

  stop(): void {
    this._running = false;
    this._timer.stop();
    this._inputHandler.destroy();
    this._eventBus.removeAllListeners();
    logger.info('App stopped');
  }

  private _update(dt: number): void {
    this._stateMachine.update(dt);
    this._frameCount++;
    this._fpsTimer += dt;
    if (this._fpsTimer >= 1000) {
      this._currentFps = this._frameCount;
      this._frameCount = 0;
      this._fpsTimer -= 1000;
    }
  }

  private _render(): void {
    this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
    this._eventBus.emit('game:render', this._ctx);
  }

  get canvas(): HTMLCanvasElement {
    return this._canvas;
  }

  get ctx(): CanvasRenderingContext2D {
    return this._ctx;
  }

  get eventBus(): EventBus {
    return this._eventBus;
  }

  get stateMachine(): StateMachine {
    return this._stateMachine;
  }

  get timer(): Timer {
    return this._timer;
  }

  get inputHandler(): InputHandler {
    return this._inputHandler;
  }

  get currentState(): string {
    return this._stateMachine.currentState;
  }

  get currentFps(): number {
    return this._currentFps;
  }
}
