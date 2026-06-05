/**
 * @file utils/random.ts
 * @description 随机数生成工具，提供各种随机数和随机选择功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export class Random {
  private _seed: number;

  constructor(seed: number | null = null) {
    this._seed = seed ?? Date.now();
  }

  next(): number {
    this._seed = (this._seed * 16807 + 0) % 2147483647;
    return (this._seed - 1) / 2147483646;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextFloat(min: number = 0, max: number = 1): number {
    return this.next() * (max - min) + min;
  }

  nextBool(probability: number = 0.5): boolean {
    return this.next() < probability;
  }

  pick<T>(array: T[]): T {
    if (array.length === 0) {
      throw new Error('Cannot pick from empty array');
    }
    return array[Math.floor(this.next() * array.length)];
  }

  shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  weightedPick<T extends { weight: number }>(items: T[]): T {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) {
      throw new Error('Total weight must be positive');
    }
    let roll = this.next() * totalWeight;
    for (const item of items) {
      roll -= item.weight;
      if (roll <= 0) {
        return item;
      }
    }
    return items[items.length - 1];
  }

  setSeed(seed: number): void {
    this._seed = seed;
  }

  get seed(): number {
    return this._seed;
  }
}

export const random: Random = new Random();
export default random;
