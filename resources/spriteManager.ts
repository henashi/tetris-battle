/**
 * @file resources/spriteManager.ts
 * @description 精灵/图像管理器，提供方块绘制和精灵渲染
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { TETROMINO_COLORS, CELL_SIZE } from '../config/constants';
import { getCurrentTheme, type ThemeConfig } from '../config/themes';

interface SpriteCache {
  key: string;
  canvas: HTMLCanvasElement;
}

export class SpriteManager {
  private _sprites: Map<string, HTMLCanvasElement>;
  private _theme: ThemeConfig;

  constructor() {
    this._sprites = new Map();
    this._theme = getCurrentTheme();
    this._generateBlockSprites();
  }

  private _generateBlockSprites(): void {
    const types = Object.keys(TETROMINO_COLORS);
    for (const type of types) {
      this._createBlockSprite(type, TETROMINO_COLORS[type]);
    }
    this._createBlockSprite('garbage', this._theme.garbageColor);
    this._createGhostSprites(types);
  }

  private _createBlockSprite(key: string, color: string): void {
    const size = CELL_SIZE;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.fillStyle = color;
    ctx.fillRect(1, 1, size - 2, size - 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(1, 1, size - 2, 3);
    ctx.fillRect(1, 1, 3, size - 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(1, size - 4, size - 2, 3);
    ctx.fillRect(size - 4, 1, 3, size - 2);
    this._sprites.set(`block_${key}`, canvas);
  }

  private _createGhostSprites(types: string[]): void {
    for (const type of types) {
      const size = CELL_SIZE;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      ctx.strokeStyle = TETROMINO_COLORS[type];
      ctx.globalAlpha = this._theme.ghostOpacity;
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, size - 4, size - 4);
      this._sprites.set(`ghost_${type}`, canvas);
    }
  }

  getBlockSprite(type: string): HTMLCanvasElement | null {
    return this._sprites.get(`block_${type}`) || null;
  }

  getGhostSprite(type: string): HTMLCanvasElement | null {
    return this._sprites.get(`ghost_${type}`) || null;
  }

  drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number, type: string, ghost: boolean = false): void {
    const sprite = ghost ? this.getGhostSprite(type) : this.getBlockSprite(type);
    if (sprite) {
      ctx.drawImage(sprite, x, y);
    } else {
      const color = TETROMINO_COLORS[type] || this._theme.garbageColor;
      ctx.fillStyle = ghost ? 'transparent' : color;
      ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      if (ghost) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = this._theme.ghostOpacity;
        ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        ctx.globalAlpha = 1;
      }
    }
  }

  refreshTheme(): void {
    this._theme = getCurrentTheme();
    this._sprites.clear();
    this._generateBlockSprites();
    logger.info('SpriteManager: sprites regenerated for new theme');
  }

  clear(): void {
    this._sprites.clear();
  }
}
