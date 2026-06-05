/**
 * @file ui/menu.ts
 * @description 菜单基类，提供菜单的通用功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { Button, type ButtonOptions } from './components/button';
import { Text, type TextOptions } from './components/text';
import { getCurrentTheme, type ThemeConfig } from '../config/themes';
import { logger } from '../utils/logger';

export abstract class Menu {
  protected _buttons: Button[];
  protected _texts: Text[];
  protected _theme: ThemeConfig;
  protected _visible: boolean;
  protected _title: string;

  constructor(title: string) {
    this._buttons = [];
    this._texts = [];
    this._theme = getCurrentTheme();
    this._visible = false;
    this._title = title;
  }

  protected addButton(options: ButtonOptions): Button {
    const button = new Button(options);
    this._buttons.push(button);
    return button;
  }

  protected addText(options: TextOptions): Text {
    const text = new Text(options);
    this._texts.push(text);
    return text;
  }

  show(): void {
    this._visible = true;
    logger.info(`Menu shown: ${this._title}`);
  }

  hide(): void {
    this._visible = false;
  }

  handleMouseMove(mx: number, my: number): void {
    this._buttons.forEach((btn) => btn.handleMouseMove(mx, my));
  }

  handleMouseDown(mx: number, my: number): boolean {
    for (const btn of this._buttons) {
      if (btn.handleMouseDown(mx, my)) {
        return true;
      }
    }
    return false;
  }

  handleMouseUp(mx: number, my: number): boolean {
    for (const btn of this._buttons) {
      if (btn.handleMouseUp(mx, my)) {
        return true;
      }
    }
    return false;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this._visible) {
      return;
    }
    this._renderBackground(ctx);
    this._renderTitle(ctx);
    this._texts.forEach((text) => text.render(ctx));
    this._buttons.forEach((btn) => btn.render(ctx));
  }

  protected _renderBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this._theme.panelBackground;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  protected _renderTitle(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this._theme.textPrimary;
    ctx.font = 'bold 42px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this._title, ctx.canvas.width / 2, 80);
  }

  refreshTheme(): void {
    this._theme = getCurrentTheme();
  }

  get visible(): boolean {
    return this._visible;
  }
}
