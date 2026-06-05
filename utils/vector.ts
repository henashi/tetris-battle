/**
 * @file utils/vector.ts
 * @description 二维向量类，提供向量运算功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export class Vector {
  public x: number;
  public y: number;

  constructor(x: number = 0, y: number = 0) {
    this.x = x;
    this.y = y;
  }

  add(other: Vector): Vector {
    return new Vector(this.x + other.x, this.y + other.y);
  }

  sub(other: Vector): Vector {
    return new Vector(this.x - other.x, this.y - other.y);
  }

  scale(scalar: number): Vector {
    return new Vector(this.x * scalar, this.y * scalar);
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vector {
    const len = this.length();
    if (len === 0) {
      return new Vector(0, 0);
    }
    return new Vector(this.x / len, this.y / len);
  }

  dot(other: Vector): number {
    return this.x * other.x + this.y * other.y;
  }

  distanceTo(other: Vector): number {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  clone(): Vector {
    return new Vector(this.x, this.y);
  }

  equals(other: Vector): boolean {
    return this.x === other.x && this.y === other.y;
  }

  set(x: number, y: number): Vector {
    this.x = x;
    this.y = y;
    return this;
  }

  static fromAngle(angle: number, magnitude: number = 1): Vector {
    return new Vector(Math.cos(angle) * magnitude, Math.sin(angle) * magnitude);
  }

  static zero(): Vector {
    return new Vector(0, 0);
  }

  static up(): Vector {
    return new Vector(0, -1);
  }

  static down(): Vector {
    return new Vector(0, 1);
  }

  static left(): Vector {
    return new Vector(-1, 0);
  }

  static right(): Vector {
    return new Vector(1, 0);
  }

  toJSON(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }
}
