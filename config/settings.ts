/**
 * @file config/settings.ts
 * @description 全局配置类，从环境变量读取配置并提供默认值
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export interface GameSettings {
  wsUrl: string;
  fps: number;
  boardWidth: number;
  boardHeight: number;
  soundEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  playerName: string;
  theme: string;
  ghostEnabled: boolean;
  holdEnabled: boolean;
  nextCount: number;
}

const DEFAULT_SETTINGS: GameSettings = {
  wsUrl: 'ws://localhost:8080',
  fps: 60,
  boardWidth: 10,
  boardHeight: 20,
  soundEnabled: true,
  musicVolume: 0.5,
  sfxVolume: 0.7,
  playerName: 'Player',
  theme: 'default',
  ghostEnabled: true,
  holdEnabled: true,
  nextCount: 5,
};

function readEnvString(key: string, fallback: string): string {
  try {
    const value = (import.meta as unknown as Record<string, Record<string, string>>).env?.[key];
    return typeof value === 'string' && value.length > 0 ? value : fallback;
  } catch {
    return fallback;
  }
}

function readEnvNumber(key: string, fallback: number): number {
  try {
    const value = (import.meta as unknown as Record<string, Record<string, string>>).env?.[key];
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function readEnvBoolean(key: string, fallback: boolean): boolean {
  try {
    const value = (import.meta as unknown as Record<string, Record<string, string>>).env?.[key];
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return fallback;
  } catch {
    return fallback;
  }
}

class Settings {
  private _settings: GameSettings;

  constructor() {
    this._settings = { ...DEFAULT_SETTINGS };
    this.loadFromEnv();
  }

  private loadFromEnv(): void {
    this._settings.wsUrl = readEnvString('VITE_WS_URL', DEFAULT_SETTINGS.wsUrl);
    this._settings.fps = readEnvNumber('VITE_GAME_FPS', DEFAULT_SETTINGS.fps);
    this._settings.boardWidth = readEnvNumber('VITE_BOARD_WIDTH', DEFAULT_SETTINGS.boardWidth);
    this._settings.boardHeight = readEnvNumber('VITE_BOARD_HEIGHT', DEFAULT_SETTINGS.boardHeight);
    this._settings.soundEnabled = readEnvBoolean('VITE_SOUND_ENABLED', DEFAULT_SETTINGS.soundEnabled);
    this._settings.musicVolume = readEnvNumber('VITE_MUSIC_VOLUME', DEFAULT_SETTINGS.musicVolume);
    this._settings.sfxVolume = readEnvNumber('VITE_SFX_VOLUME', DEFAULT_SETTINGS.sfxVolume);
    this._settings.playerName = readEnvString('VITE_PLAYER_NAME', DEFAULT_SETTINGS.playerName);
  }

  get settings(): GameSettings {
    return { ...this._settings };
  }

  get<K extends keyof GameSettings>(key: K): GameSettings[K] {
    return this._settings[key];
  }

  set<K extends keyof GameSettings>(key: K, value: GameSettings[K]): void {
    this._settings[key] = value;
  }

  update(partial: Partial<GameSettings>): void {
    Object.assign(this._settings, partial);
  }

  reset(): void {
    this._settings = { ...DEFAULT_SETTINGS };
  }

  toJSON(): GameSettings {
    return { ...this._settings };
  }
}

export const settings: Settings = new Settings();
export default settings;
