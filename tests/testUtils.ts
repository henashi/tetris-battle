/**
 * @file tests/testUtils.ts
 * @description 工具函数单元测试，测试向量、矩形、随机数等工具
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { describe, it, expect } from 'vitest';
import { Vector } from '../utils/vector';
import { Rect } from '../utils/rect';
import { Random } from '../utils/random';
import { Storage } from '../utils/storage';
import { clamp, lerp, formatTime, formatScore, generateId, colorToRgba, rotateMatrix90CW, deepClone } from '../utils/helpers';
import { Logger, LogLevel } from '../utils/logger';

describe('Vector', () => {
  it('should create a vector with default values', () => {
    const v = new Vector();
    expect(v.x).toBe(0);
    expect(v.y).toBe(0);
  });

  it('should add two vectors', () => {
    const a = new Vector(3, 4);
    const b = new Vector(1, 2);
    const result = a.add(b);
    expect(result.x).toBe(4);
    expect(result.y).toBe(6);
  });

  it('should subtract two vectors', () => {
    const a = new Vector(5, 7);
    const b = new Vector(2, 3);
    const result = a.sub(b);
    expect(result.x).toBe(3);
    expect(result.y).toBe(4);
  });

  it('should scale a vector', () => {
    const v = new Vector(3, 4);
    const result = v.scale(2);
    expect(result.x).toBe(6);
    expect(result.y).toBe(8);
  });

  it('should calculate length', () => {
    const v = new Vector(3, 4);
    expect(v.length()).toBe(5);
  });

  it('should normalize a vector', () => {
    const v = new Vector(3, 4);
    const n = v.normalize();
    expect(n.length()).toBeCloseTo(1);
  });

  it('should calculate distance between two vectors', () => {
    const a = new Vector(0, 0);
    const b = new Vector(3, 4);
    expect(a.distanceTo(b)).toBe(5);
  });

  it('should clone a vector', () => {
    const v = new Vector(5, 10);
    const c = v.clone();
    expect(c.x).toBe(5);
    expect(c.y).toBe(10);
    c.x = 99;
    expect(v.x).toBe(5);
  });

  it('should create vector from angle', () => {
    const v = Vector.fromAngle(0, 5);
    expect(v.x).toBeCloseTo(5);
    expect(v.y).toBeCloseTo(0);
  });
});

describe('Rect', () => {
  it('should create a rect with default values', () => {
    const r = new Rect();
    expect(r.x).toBe(0);
    expect(r.y).toBe(0);
    expect(r.width).toBe(0);
    expect(r.height).toBe(0);
  });

  it('should calculate bounds correctly', () => {
    const r = new Rect(10, 20, 30, 40);
    expect(r.left).toBe(10);
    expect(r.right).toBe(40);
    expect(r.top).toBe(20);
    expect(r.bottom).toBe(60);
    expect(r.centerX).toBe(25);
    expect(r.centerY).toBe(40);
  });

  it('should detect point containment', () => {
    const r = new Rect(10, 10, 50, 50);
    expect(r.contains(30, 30)).toBe(true);
    expect(r.contains(5, 5)).toBe(false);
  });

  it('should detect intersection', () => {
    const a = new Rect(0, 0, 50, 50);
    const b = new Rect(25, 25, 50, 50);
    const c = new Rect(100, 100, 50, 50);
    expect(a.intersects(b)).toBe(true);
    expect(a.intersects(c)).toBe(false);
  });

  it('should inflate a rect', () => {
    const r = new Rect(10, 10, 30, 30);
    const inflated = r.inflate(5, 5);
    expect(inflated.x).toBe(5);
    expect(inflated.width).toBe(40);
  });

  it('should create rect from bounds', () => {
    const r = Rect.fromBounds(10, 20, 50, 60);
    expect(r.width).toBe(40);
    expect(r.height).toBe(40);
  });
});

describe('Random', () => {
  it('should generate numbers in range', () => {
    const rng = new Random(42);
    for (let i = 0; i < 100; i++) {
      const val = rng.nextFloat(0, 1);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(1);
    }
  });

  it('should generate integers in range', () => {
    const rng = new Random(42);
    for (let i = 0; i < 100; i++) {
      const val = rng.nextInt(1, 6);
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(6);
    }
  });

  it('should be deterministic with same seed', () => {
    const rng1 = new Random(12345);
    const rng2 = new Random(12345);
    for (let i = 0; i < 10; i++) {
      expect(rng1.next()).toBeCloseTo(rng2.next());
    }
  });

  it('should pick from array', () => {
    const rng = new Random(42);
    const arr = ['a', 'b', 'c'];
    const pick = rng.pick(arr);
    expect(arr).toContain(pick);
  });

  it('should shuffle array', () => {
    const rng = new Random(42);
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = rng.shuffle(arr);
    expect(shuffled.length).toBe(arr.length);
    expect(shuffled.sort((a, b) => a - b)).toEqual(arr);
  });

  it('should throw on empty array pick', () => {
    const rng = new Random();
    expect(() => rng.pick([])).toThrow();
  });
});

describe('Helpers', () => {
  it('should clamp values', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it('should lerp values', () => {
    expect(lerp(0, 100, 0.5)).toBe(50);
    expect(lerp(0, 100, 0)).toBe(0);
    expect(lerp(0, 100, 1)).toBe(100);
  });

  it('should format time correctly', () => {
    expect(formatTime(0)).toBe('00:00.00');
    expect(formatTime(61000)).toBe('01:01.00');
    expect(formatTime(1234)).toBe('00:01.23');
  });

  it('should format score with locale', () => {
    const formatted = formatScore(1000);
    expect(formatted).toContain('1');
    expect(formatted).toContain('000');
  });

  it('should generate unique IDs', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      ids.add(generateId());
    }
    expect(ids.size).toBe(100);
  });

  it('should convert hex to rgba', () => {
    const rgba = colorToRgba('#ff0000', 0.5);
    expect(rgba).toBe('rgba(255, 0, 0, 0.5)');
  });

  it('should rotate matrix 90 degrees CW', () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];
    const rotated = rotateMatrix90CW(matrix);
    expect(rotated).toEqual([
      [7, 4, 1],
      [8, 5, 2],
      [9, 6, 3],
    ]);
  });

  it('should deep clone objects', () => {
    const obj = { a: 1, b: { c: 2 } };
    const cloned = deepClone(obj);
    expect(cloned).toEqual(obj);
    cloned.b.c = 99;
    expect(obj.b.c).toBe(2);
  });
});

describe('Logger', () => {
  it('should create logger with prefix', () => {
    const log = new Logger('Test');
    expect(log).toBeDefined();
  });

  it('should respect log level', () => {
    const log = new Logger('Test', LogLevel.ERROR);
    expect(() => log.debug('test')).not.toThrow();
    expect(() => log.info('test')).not.toThrow();
    expect(() => log.warn('test')).not.toThrow();
  });
});

describe('Storage', () => {
  let store: Storage;

  beforeEach(() => {
    localStorage.clear();
    store = new Storage('test_');
  });

  it('should store and retrieve values', () => {
    store.set('key', { value: 42 });
    const result = store.get<{ value: number }>('key');
    expect(result).toEqual({ value: 42 });
  });

  it('should return default value for missing keys', () => {
    const result = store.get('missing', 'default');
    expect(result).toBe('default');
  });

  it('should check key existence', () => {
    store.set('exists', true);
    expect(store.has('exists')).toBe(true);
    expect(store.has('notexists')).toBe(false);
  });

  it('should remove keys', () => {
    store.set('key', 'value');
    store.remove('key');
    expect(store.has('key')).toBe(false);
  });

  it('should clear all keys with prefix', () => {
    store.set('a', 1);
    store.set('b', 2);
    store.clear();
    expect(store.has('a')).toBe(false);
    expect(store.has('b')).toBe(false);
  });
});
