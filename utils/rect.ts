/**
 * @file utils/rect.ts
 * @description 矩形类，提供矩形运算和碰撞检测功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export class Rect {
  public x: number;
  public y: number;
  public width: number;
  public height: number;

  constructor(x: number = 0, y: number = 0, width: number = 0, height: number = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  get left(): number {
    return this.x;
  }

  get right(): number {
    return this.x + this.width;
  }

  get top(): number {
    return this.y;
  }

  get bottom(): number {
    return this.y + this.height;
  }

  get centerX(): number {
    return this.x + this.width / 2;
  }

  get centerY(): number {
    return this.y + this.height / 2;
  }

  contains(px: number, py: number): boolean {
    return px >= this.left && px <= this.right && py >= this.top && py <= this.bottom;
  }

  intersects(other: Rect): boolean {
    return !(
      this.right < other.left ||
      this.left > other.right ||
      this.bottom < other.top ||
      this.top > other.bottom
    );
  }

  inflate(dx: number, dy: number): Rect {
    return new Rect(
      this.x - dx,
      this.y - dy,
      this.width + dx * 2,
      this.height + dy * 2,
    );
  }

  clamp(maxRect: Rect): Rect {
    const x = Math.max(maxRect.x, Math.min(this.x, maxRect.right - this.width));
    const y = Math.max(maxRect.y, Math.min(this.y, maxRect.bottom - this.height));
    return new Rect(x, y, this.width, this.height);
  }

  clone(): Rect {
    return new Rect(this.x, this.y, this.width, this.height);
  }

  equals(other: Rect): boolean {
    return (
      this.x === other.x &&
      this.y === other.y &&
      this.width === other.width &&
      this.height === other.height
    );
  }

  static fromBounds(left: number, top: number, right: number, bottom: number): Rect {
    return new Rect(left, top, right - left, bottom - top);
  }

  static fromCenter(cx: number, cy: number, width: number, height: number): Rect {
    return new Rect(cx - width / 2, cy - height / 2, width, height);
  }

  toJSON(): { x: number; y: number; width: number; height: number } {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}
