/**
 * @file ui/mainMenu.ts
 * @description 主菜单，提供游戏模式选择和导航
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { Menu } from './menu';
import { EventBus } from '../core/eventBus';
import { GAME_MODES, EVENT_NAMES } from '../config/constants';
import { logger } from '../utils/logger';

export class MainMenu extends Menu {
  private _eventBus: EventBus;

  constructor(eventBus: EventBus) {
    super('俄罗斯方块对战版');
    this._eventBus = eventBus;
    this._setupButtons();
  }

  private _setupButtons(): void {
    const centerX = 400;
    const startY = 180;
    const btnWidth = 260;
    const btnHeight = 50;
    const gap = 65;

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY,
      width: btnWidth,
      height: btnHeight,
      text: '🎮 经典模式',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:startGame', GAME_MODES.CLASSIC);
        this.hide();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap,
      width: btnWidth,
      height: btnHeight,
      text: '⚡ 竞速模式',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:startGame', GAME_MODES.SPRINT);
        this.hide();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 2,
      width: btnWidth,
      height: btnHeight,
      text: '⚔️ 对战模式',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:startGame', GAME_MODES.BATTLE);
        this.hide();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 3,
      width: btnWidth,
      height: btnHeight,
      text: '🏃 马拉松模式',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:startGame', GAME_MODES.MARATHON);
        this.hide();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 4,
      width: btnWidth,
      height: btnHeight,
      text: '⚙️ 设置',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:openSettings', null);
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 5,
      width: btnWidth,
      height: btnHeight,
      text: '🏆 排行榜',
      fontSize: 20,
      onClick: () => {
        this._eventBus.emit('menu:openLeaderboard', null);
      },
    });

    this.addText({
      x: 400,
      y: 560,
      text: '按 ESC 暂停 | 方向键移动 | 空格硬降 | C暂存',
      fontSize: 14,
      color: this._theme.textSecondary,
      align: 'center',
    });
  }

  protected _renderTitle(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.fillStyle = this._theme.accent;
    ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = this._theme.accent;
    ctx.shadowBlur = 20;
    ctx.fillText('俄罗斯方块对战版', ctx.canvas.width / 2, 70);
    ctx.shadowBlur = 0;
    ctx.fillStyle = this._theme.textSecondary;
    ctx.font = '18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('TETRIS BATTLE', ctx.canvas.width / 2, 115);
    ctx.restore();
  }
}
