/**
 * @file ui/components/button.ts
 * @description 按钮组件，提供可交互的UI按钮
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { Rect } from '../../utils/rect';
import { getCurrentTheme, type ThemeConfig } from '../../config/themes';
import { logger } from '../../utils/logger';

export interface ButtonOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize?: number;
  onClick?: () => void;
  color?: string;
  hoverColor?: string;
  textColor?: string;
}

export class Button {
  private _rect: Rect;
  private _text: string;
  private _fontSize: number;
  private _onClick: (() => void) | null;
  private _hovered: boolean;
  private _pressed: boolean;
  private _color: string;
  private _hoverColor: string;
  private _textColor: string;
  private _theme: ThemeConfig;
  private _enabled: boolean;
  private _visible: boolean;

  constructor(options: ButtonOptions) {
    this._rect = new Rect(options.x, options.y, options.width, options.height);
    this._text = options.text;
    this._fontSize = options.fontSize || 18;
    this._onClick = options.onClick || null;
    this._hovered = false;
    this._pressed = false;
    this._theme = getCurrentTheme();
    this._color = options.color || this._theme.accent;
    this._hoverColor = options.hoverColor || this._theme.accentHover;
    this._textColor = options.textColor || this._theme.textPrimary;
    this._enabled = true;
    this._visible = true;
  }

  handleMouseMove(mx: number, my: number): void {
    if (!this._visible || !this._enabled) {
      this._hovered = false;
      return;
    }
    this._hovered = this._rect.contains(mx, my);
  }

  handleMouseDown(mx: number, my: number): boolean {
    if (!this._visible || !this._enabled) {
      return false;
    }
    if (this._rect.contains(mx, my)) {
      this._pressed = true;
      return true;
    }
    return false;
  }

  handleMouseUp(mx: number, my: number): boolean {
    if (!this._visible || !this._enabled) {
      this._pressed = false;
      return false;
    }
    if (this._pressed && this._rect.contains(mx, my)) {
      this._pressed = false;
      if (this._onClick) {
        try {
          this._onClick();
        } catch (error) {
          logger.error(`Button click error: ${this._text}`, error);
        }
      }
      return true;
    }
    this._pressed = false;
    return false;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this._visible) {
      return;
    }
    const r = this._rect;
    const bgColor = this._hovered ? this._hoverColor : this._color;
    ctx.fillStyle = this._enabled ? bgColor : '#555566';
    ctx.beginPath();
    const radius = 6;
    ctx.moveTo(r.x + radius, r.y);
    ctx.lineTo(r.x + r.width - radius, r.y);
    ctx.quadraticCurveTo(r.x + r.width, r.y, r.x + r.width, r.y + radius);
    ctx.lineTo(r.x + r.width, r.y + r.height - radius);
    ctx.quadraticCurveTo(r.x + r.width, r.y + r.height, r.x + r.width - radius, r.y + r.height);
    ctx.lineTo(r.x + radius, r.y + r.height);
    ctx.quadraticCurveTo(r.x, r.y + r.height, r.x, r.y + r.height - radius);
    ctx.lineTo(r.x, r.y + radius);
    ctx.quadraticCurveTo(r.x, r.y, r.x + radius, r.y);
    ctx.closePath();
    ctx.fill();
    if (this._pressed && this._hovered) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fill();
    }
    ctx.fillStyle = this._enabled ? this._textColor : '#888899';
    ctx.font = `bold ${this._fontSize}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this._text, r.centerX, r.centerY);
  }

  set onClick(fn: () => void) {
    this._onClick = fn;
  }

  set enabled(value: boolean) {
    this._enabled = value;
  }

  get enabled(): boolean {
    return this._enabled;
  }

  set visible(value: boolean) {
    this._visible = value;
  }

  get visible(): boolean {
    return this._visible;
  }

  get rect(): Rect {
    return this._rect;
  }

  set text(value: string) {
    this._text = value;
  }

  get text(): string {
    return this._text;
  }
}
