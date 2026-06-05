/**
 * @file core/index.ts
 * @description 核心模块入口，导出所有核心类
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export { App } from './app';
export { EventBus, eventBus, type EventCallback } from './eventBus';
export { StateMachine, type StateHandler, type StateTransition } from './stateMachine';
export { Timer, type TimerCallback } from './timer';
export { InputHandler, type KeyBinding } from './inputHandler';
