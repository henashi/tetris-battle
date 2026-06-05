/**
 * @file src/main.ts
 * @description 项目入口文件，初始化并启动应用
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { App } from '../core/app';
import { DataModel } from '../models/dataModel';
import { StateModel } from '../models/stateModel';
import { ConfigModel } from '../models/configModel';
import { SpriteManager } from '../resources/spriteManager';
import { SoundManager } from '../resources/soundManager';
import { AssetManager } from '../resources/assetManager';
import { AppView } from '../ui/app';
import { logger } from '../utils/logger';
import { EVENT_NAMES } from '../config/constants';

async function main(): Promise<void> {
  try {
    logger.info('Tetris Battle starting...');

    const app = new App();
    const dataModel = new DataModel('player1', app.eventBus);
    const stateModel = new StateModel('player1', app.eventBus);
    const configModel = new ConfigModel('player1', app.eventBus);
    const spriteManager = new SpriteManager();
    const soundManager = new SoundManager();
    const assetManager = new AssetManager();

    await assetManager.loadAll((loaded, total) => {
      logger.info(`Loading assets: ${loaded}/${total}`);
    });

    try {
      await soundManager.loadAll();
    } catch {
      logger.warn('Some audio files failed to load, continuing without them');
    }

    const appView = new AppView(
      app.eventBus,
      app.stateMachine,
      dataModel,
      stateModel,
      configModel,
      spriteManager,
      soundManager,
    );

    await appView.init();

    app.canvas.addEventListener('mousemove', (e: MouseEvent) => {
      const rect = app.canvas.getBoundingClientRect();
      const scaleX = app.canvas.width / rect.width;
      const scaleY = app.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      appView.handleMouseMove(mx, my);
    });

    app.canvas.addEventListener('mousedown', (e: MouseEvent) => {
      const rect = app.canvas.getBoundingClientRect();
      const scaleX = app.canvas.width / rect.width;
      const scaleY = app.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      appView.handleMouseDown(mx, my);
    });

    app.canvas.addEventListener('mouseup', (e: MouseEvent) => {
      const rect = app.canvas.getBoundingClientRect();
      const scaleX = app.canvas.width / rect.width;
      const scaleY = app.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      appView.handleMouseUp(mx, my);
    });

    app.eventBus.on(EVENT_NAMES.GAME_OVER, () => {
      soundManager.playSfx('sfx_gameover');
    });

    app.eventBus.on(EVENT_NAMES.LINES_CLEAR, (data) => {
      const d = data as { count: number };
      if (d.count >= 4) {
        soundManager.playSfx('sfx_tetris');
      } else {
        soundManager.playSfx('sfx_clear');
      }
    });

    app.eventBus.on(EVENT_NAMES.PIECE_LOCK, () => {
      soundManager.playSfx('sfx_drop');
    });

    app.eventBus.on(EVENT_NAMES.PIECE_HOLD, () => {
      soundManager.playSfx('sfx_hold');
    });

    app.start();
    logger.info('Tetris Battle started successfully!');
  } catch (error) {
    logger.error('Failed to start Tetris Battle', error);
    const body = document.body;
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = 'color: #ff3355; padding: 20px; font-family: monospace; white-space: pre-wrap;';
    errorDiv.textContent = `启动失败: ${error instanceof Error ? error.message : String(error)}`;
    body.appendChild(errorDiv);
  }
}

main();
