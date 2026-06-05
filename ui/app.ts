/**
 * @file ui/app.ts
 * @description 主UI视图，管理所有UI组件的渲染和交互
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { EventBus } from '../core/eventBus';
import { StateMachine } from '../core/stateMachine';
import { MainMenu } from './mainMenu';
import { SettingsMenu } from './settingsMenu';
import { Hud } from './hud';
import { DataModel } from '../models/dataModel';
import { StateModel } from '../models/stateModel';
import { ConfigModel } from '../models/configModel';
import { SpriteManager } from '../resources/spriteManager';
import { SoundManager } from '../resources/soundManager';
import { BusinessService } from '../services/businessService';
import { DataService } from '../services/dataService';
import { StateService } from '../services/stateService';
import { getCurrentTheme } from '../config/themes';
import { EVENT_NAMES, GAME_MODES } from '../config/constants';
import { logger } from '../utils/logger';

export class AppView {
  private _eventBus: EventBus;
  private _stateMachine: StateMachine;
  private _mainMenu: MainMenu;
  private _settingsMenu: SettingsMenu;
  private _hud: Hud;
  private _dataModel: DataModel;
  private _stateModel: StateModel;
  private _configModel: ConfigModel;
  private _spriteManager: SpriteManager;
  private _soundManager: SoundManager;
  private _businessService: BusinessService;
  private _dataService: DataService;
  private _stateService: StateService;
  private _gameOverAlpha: number;
  private _showingGameOver: boolean;

  constructor(
    eventBus: EventBus,
    stateMachine: StateMachine,
    dataModel: DataModel,
    stateModel: StateModel,
    configModel: ConfigModel,
    spriteManager: SpriteManager,
    soundManager: SoundManager,
  ) {
    this._eventBus = eventBus;
    this._stateMachine = stateMachine;
    this._dataModel = dataModel;
    this._stateModel = stateModel;
    this._configModel = configModel;
    this._spriteManager = spriteManager;
    this._soundManager = soundManager;
    this._gameOverAlpha = 0;
    this._showingGameOver = false;

    this._mainMenu = new MainMenu(eventBus);
    this._settingsMenu = new SettingsMenu(eventBus, configModel);
    this._hud = new Hud(stateModel, dataModel, spriteManager, eventBus);

    this._businessService = new BusinessService(eventBus, dataModel, stateModel);
    this._dataService = new DataService(eventBus);
    this._stateService = new StateService(eventBus, stateMachine);

    this._setupEventListeners();
  }

  async init(): Promise<void> {
    await this._businessService.init();
    await this._dataService.init();
    await this._stateService.init();
    this._mainMenu.show();
    logger.info('AppView initialized');
  }

  private _setupEventListeners(): void {
    this._eventBus.on('menu:startGame', (data) => {
      const mode = data as string;
      this._startGame(mode);
    });

    this._eventBus.on('menu:openSettings', () => {
      this._mainMenu.hide();
      this._settingsMenu.show();
    });

    this._eventBus.on('menu:back', () => {
      this._settingsMenu.hide();
      this._mainMenu.show();
    });

    this._eventBus.on('menu:openLeaderboard', () => {
      logger.info('Leaderboard opened');
    });

    this._eventBus.on(EVENT_NAMES.GAME_OVER, (data) => {
      this._showingGameOver = true;
      this._gameOverAlpha = 0;
      const d = data as { score: number; level: number; lines: number };
      this._dataService.addHighScore({
        playerName: this._configModel.playerName,
        score: d.score,
        level: d.level,
        lines: d.lines,
        gameMode: this._stateModel.gameMode,
      });
      this._dataService.updateStats(
        this._stateModel.gameMode,
        d.score,
        d.level,
        d.lines,
        this._stateModel.combo,
        this._businessService.tetrisCount,
        this._businessService.tSpinCount,
      );
    });

    this._eventBus.on('game:update', (data) => {
      const dt = data as number;
      this._businessService.update(dt);
      this._hud.update(dt);
      if (this._showingGameOver) {
        this._gameOverAlpha = Math.min(1, this._gameOverAlpha + dt / 500);
      }
    });

    this._eventBus.on('game:render', (data) => {
      const ctx = data as CanvasRenderingContext2D;
      this._render(ctx);
    });
  }

  private _startGame(mode: string): void {
    this._mainMenu.hide();
    this._settingsMenu.hide();
    this._showingGameOver = false;
    this._gameOverAlpha = 0;
    this._businessService.startGame(mode);
    this._hud.show();
    if (mode === GAME_MODES.BATTLE) {
      this._stateMachine.transition('battle');
    } else {
      this._stateMachine.transition('playing');
    }
  }

  private _render(ctx: CanvasRenderingContext2D): void {
    const theme = getCurrentTheme();
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const state = this._stateMachine.currentState;
    if (state === 'menu') {
      this._mainMenu.render(ctx);
    } else if (state === 'playing' || state === 'battle') {
      this._hud.render(ctx);
    } else if (state === 'paused') {
      this._hud.render(ctx);
      this._renderPauseOverlay(ctx);
    } else if (state === 'gameover') {
      this._hud.render(ctx);
      this._renderGameOverOverlay(ctx);
    } else if (state === 'replay') {
      this._hud.render(ctx);
    }
  }

  private _renderPauseOverlay(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const theme = getCurrentTheme();
    ctx.fillStyle = theme.textPrimary;
    ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('暂停', ctx.canvas.width / 2, ctx.canvas.height / 2 - 30);
    ctx.font = '20px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = theme.textSecondary;
    ctx.fillText('按 ESC 继续', ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
  }

  private _renderGameOverOverlay(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = `rgba(0, 0, 0, ${this._gameOverAlpha * 0.7})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const theme = getCurrentTheme();
    ctx.globalAlpha = this._gameOverAlpha;
    ctx.fillStyle = theme.danger;
    ctx.font = 'bold 52px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME OVER', ctx.canvas.width / 2, ctx.canvas.height / 2 - 60);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = '24px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`分数: ${this._stateModel.score.toLocaleString()}`, ctx.canvas.width / 2, ctx.canvas.height / 2);
    ctx.fillText(`等级: ${this._stateModel.level}  消行: ${this._stateModel.lines}`, ctx.canvas.width / 2, ctx.canvas.height / 2 + 40);
    ctx.fillStyle = theme.textSecondary;
    ctx.font = '18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('按 ESC 返回菜单', ctx.canvas.width / 2, ctx.canvas.height / 2 + 100);
    ctx.globalAlpha = 1;
  }

  handleMouseMove(mx: number, my: number): void {
    this._mainMenu.handleMouseMove(mx, my);
    this._settingsMenu.handleMouseMove(mx, my);
  }

  handleMouseDown(mx: number, my: number): boolean {
    if (this._mainMenu.visible) {
      return this._mainMenu.handleMouseDown(mx, my);
    }
    if (this._settingsMenu.visible) {
      return this._settingsMenu.handleMouseDown(mx, my);
    }
    return false;
  }

  handleMouseUp(mx: number, my: number): boolean {
    if (this._mainMenu.visible) {
      return this._mainMenu.handleMouseUp(mx, my);
    }
    if (this._settingsMenu.visible) {
      return this._settingsMenu.handleMouseUp(mx, my);
    }
    return false;
  }

  destroy(): void {
    this._businessService.destroy();
    this._dataService.destroy();
    this._stateService.destroy();
    this._soundManager.destroy();
  }
}
