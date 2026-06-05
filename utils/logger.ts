/**
 * @file utils/logger.ts
 * @description 日志工具，提供分级日志记录功能
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

export class Logger {
  private _level: LogLevel;
  private _prefix: string;

  constructor(prefix: string = 'TetrisBattle', level: LogLevel = LogLevel.INFO) {
    this._prefix = prefix;
    this._level = level;
  }

  setLevel(level: LogLevel): void {
    this._level = level;
  }

  private formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString().slice(11, 23);
    return `[${timestamp}][${this._prefix}][${level}] ${message}`;
  }

  debug(message: string, ...args: unknown[]): void {
    if (this._level <= LogLevel.DEBUG) {
      console.log(this.formatMessage('DEBUG', message), ...args);
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this._level <= LogLevel.INFO) {
      console.info(this.formatMessage('INFO', message), ...args);
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this._level <= LogLevel.WARN) {
      console.warn(this.formatMessage('WARN', message), ...args);
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this._level <= LogLevel.ERROR) {
      console.error(this.formatMessage('ERROR', message), ...args);
    }
  }
}

export const logger: Logger = new Logger();
export default logger;
