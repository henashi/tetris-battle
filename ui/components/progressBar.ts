/**
 * @file ui/components/progressBar.ts
 * @description 进度条组件，提供可视化进度显示
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { getCurrentTheme, type ThemeConfig } from '../../config/themes';

export interface ProgressBarOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  maxValue: number;
  fillColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  showText?: boolean;
}

export class ProgressBar {
  private _x: number;
  private _y: number;
  private _width: number;
  private _height: number;
  private _value: number;
  private _maxValue: number;
  private _fillColor: string;
  private _backgroundColor: string;
  private _borderColor: string;
  private _showText: boolean;
  private _theme: ThemeConfig;
  private _visible: boolean;

  constructor(options: ProgressBarOptions) {
    this._x = options.x;
    this._y = options.y;
    this._width = options.width;
    this._height = options.height;
    this._value = options.value;
    this._maxValue = options.maxValue;
    this._theme = getCurrentTheme();
    this._fillColor = options.fillColor || this._theme.accent;
    this._backgroundColor = options.backgroundColor || 'rgba(30, 30, 60, 0.8)';
    this._borderColor = options.borderColor || this._theme.panelBorder;
    this._showText = options.showText || false;
    this._visible = true;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this._visible) {
      return;
    }
    ctx.fillStyle = this._backgroundColor;
    ctx.fillRect(this._x, this._y, this._width, this._height);
    const ratio = Math.max(0, Math.min(1, this._value / this._maxValue));
    const fillWidth = this._width * ratio;
    ctx.fillStyle = this._fillColor;
    ctx.fillRect(this._x, this._y, fillWidth, this._height);
    ctx.strokeStyle = this._borderColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(this._x, this._y, this._width, this._height);
    if (this._showText) {
      ctx.fillStyle = this._theme.textPrimary;
      ctx.font = `bold ${Math.max(10, this._height - 4)}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${Math.floor(this._value)}/${Math.floor(this._maxValue)}`,
        this._x + this._width / 2,
        this._y + this._height / 2,
      );
    }
  }

  set value(v: number) {
    this._value = v;
  }

  get value(): number {
    return this._value;
  }

  set maxValue(v: number) {
    this._maxValue = v;
  }

  set visible(v: boolean) {
    this._visible = v;
  }

  get visible(): boolean {
    return this._visible;
  }
}
