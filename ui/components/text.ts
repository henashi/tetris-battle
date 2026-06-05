/**
 * @file ui/components/text.ts
 * @description 文本组件，提供文本渲染功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { getCurrentTheme, type ThemeConfig } from '../../config/themes';

export interface TextOptions {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  color?: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  bold?: boolean;
  fontFamily?: string;
}

export class Text {
  private _x: number;
  private _y: number;
  private _text: string;
  private _fontSize: number;
  private _color: string;
  private _align: CanvasTextAlign;
  private _baseline: CanvasTextBaseline;
  private _bold: boolean;
  private _fontFamily: string;
  private _theme: ThemeConfig;
  private _visible: boolean;
  private _alpha: number;

  constructor(options: TextOptions) {
    this._x = options.x;
    this._y = options.y;
    this._text = options.text;
    this._fontSize = options.fontSize || 16;
    this._theme = getCurrentTheme();
    this._color = options.color || this._theme.textPrimary;
    this._align = options.align || 'left';
    this._baseline = options.baseline || 'top';
    this._bold = options.bold || false;
    this._fontFamily = options.fontFamily || '"Segoe UI", Arial, sans-serif';
    this._visible = true;
    this._alpha = 1;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this._visible) {
      return;
    }
    ctx.save();
    ctx.globalAlpha = this._alpha;
    const weight = this._bold ? 'bold' : 'normal';
    ctx.font = `${weight} ${this._fontSize}px ${this._fontFamily}`;
    ctx.fillStyle = this._color;
    ctx.textAlign = this._align;
    ctx.textBaseline = this._baseline;
    ctx.fillText(this._text, this._x, this._y);
    ctx.restore();
  }

  set text(value: string) {
    this._text = value;
  }

  get text(): string {
    return this._text;
  }

  set color(value: string) {
    this._color = value;
  }

  set x(value: number) {
    this._x = value;
  }

  set y(value: number) {
    this._y = value;
  }

  set alpha(value: number) {
    this._alpha = Math.max(0, Math.min(1, value));
  }

  set visible(value: boolean) {
    this._visible = value;
  }

  get visible(): boolean {
    return this._visible;
  }
}
