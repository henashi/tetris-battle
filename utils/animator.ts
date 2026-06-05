/**
 * @file utils/animator.ts
 * @description 动画器类，提供补间动画和缓动函数
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export type EasingFunction = (t: number) => number;

export const Easing: Record<string, EasingFunction> = {
  linear: (t: number): number => t,
  easeInQuad: (t: number): number => t * t,
  easeOutQuad: (t: number): number => t * (2 - t),
  easeInOutQuad: (t: number): number => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  easeInCubic: (t: number): number => t * t * t,
  easeOutCubic: (t: number): number => --t * t * t + 1,
  easeInOutCubic: (t: number): number =>
    t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeOutBounce: (t: number): number => {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t;
    } else if (t < 2 / 2.75) {
      return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    } else if (t < 2.5 / 2.75) {
      return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    } else {
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
    }
  },
};

export interface AnimationOptions {
  from: number;
  to: number;
  duration: number;
  easing?: EasingFunction;
  onUpdate: (value: number) => void;
  onComplete?: () => void;
}

export class Animator {
  private _animations: Map<string, AnimationState>;
  private _running: boolean;

  constructor() {
    this._animations = new Map();
    this._running = false;
  }

  add(id: string, options: AnimationOptions): void {
    const state: AnimationState = {
      from: options.from,
      to: options.to,
      duration: options.duration,
      easing: options.easing || Easing.linear,
      onUpdate: options.onUpdate,
      onComplete: options.onComplete || null,
      elapsed: 0,
      finished: false,
    };
    this._animations.set(id, state);
    if (!this._running) {
      this._running = true;
    }
  }

  remove(id: string): void {
    this._animations.delete(id);
  }

  update(deltaTime: number): void {
    if (!this._running || this._animations.size === 0) {
      return;
    }
    const finishedIds: string[] = [];
    this._animations.forEach((state, id) => {
      if (state.finished) {
        finishedIds.push(id);
        return;
      }
      state.elapsed += deltaTime;
      const rawT = Math.min(state.elapsed / state.duration, 1);
      const t = state.easing(rawT);
      const value = state.from + (state.to - state.from) * t;
      state.onUpdate(value);
      if (rawT >= 1) {
        state.finished = true;
        if (state.onComplete) {
          state.onComplete();
        }
        finishedIds.push(id);
      }
    });
    finishedIds.forEach((id) => this._animations.delete(id));
    if (this._animations.size === 0) {
      this._running = false;
    }
  }

  clear(): void {
    this._animations.clear();
    this._running = false;
  }

  get isRunning(): boolean {
    return this._running;
  }
}

interface AnimationState {
  from: number;
  to: number;
  duration: number;
  easing: EasingFunction;
  onUpdate: (value: number) => void;
  onComplete: (() => void) | null;
  elapsed: number;
  finished: boolean;
}
