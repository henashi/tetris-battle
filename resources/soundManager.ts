/**
 * @file resources/soundManager.ts
 * @description 音效管理器，管理游戏音效和背景音乐
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { AUDIO_ASSETS, type AssetPath } from '../config/assets';

export class SoundManager {
  private _audioContext: AudioContext | null;
  private _buffers: Map<string, AudioBuffer>;
  private _currentBgm: AudioBufferSourceNode | null;
  private _bgmGain: GainNode | null;
  private _sfxGain: GainNode | null;
  private _musicVolume: number;
  private _sfxVolume: number;
  private _soundEnabled: boolean;
  private _loading: boolean;

  constructor() {
    this._audioContext = null;
    this._buffers = new Map();
    this._currentBgm = null;
    this._bgmGain = null;
    this._sfxGain = null;
    this._musicVolume = 0.5;
    this._sfxVolume = 0.7;
    this._soundEnabled = true;
    this._loading = false;
  }

  private _ensureContext(): AudioContext {
    if (!this._audioContext) {
      this._audioContext = new AudioContext();
      this._bgmGain = this._audioContext.createGain();
      this._bgmGain.connect(this._audioContext.destination);
      this._bgmGain.gain.value = this._musicVolume;
      this._sfxGain = this._audioContext.createGain();
      this._sfxGain.connect(this._audioContext.destination);
      this._sfxGain.gain.value = this._sfxVolume;
    }
    if (this._audioContext.state === 'suspended') {
      this._audioContext.resume();
    }
    return this._audioContext;
  }

  async loadAll(): Promise<void> {
    if (this._loading) {
      return;
    }
    this._loading = true;
    const audioAssets = AUDIO_ASSETS;
    const promises = audioAssets.map((asset) => this._loadAudio(asset));
    await Promise.allSettled(promises);
    this._loading = false;
    logger.info(`SoundManager: loaded ${this._buffers.size} audio files`);
  }

  private async _loadAudio(asset: AssetPath): Promise<void> {
    try {
      const ctx = this._ensureContext();
      const response = await fetch(asset.src);
      if (!response.ok) {
        logger.warn(`Failed to fetch audio: ${asset.src}`);
        return;
      }
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      this._buffers.set(asset.key, audioBuffer);
    } catch (error) {
      logger.warn(`Failed to load audio: ${asset.src}`, error);
    }
  }

  playSfx(key: string): void {
    if (!this._soundEnabled) {
      return;
    }
    try {
      const ctx = this._ensureContext();
      const buffer = this._buffers.get(key);
      if (!buffer || !this._sfxGain) {
        return;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this._sfxGain);
      source.start(0);
    } catch (error) {
      logger.error(`Failed to play SFX: ${key}`, error);
    }
  }

  playBgm(key: string, loop: boolean = true): void {
    if (!this._soundEnabled) {
      return;
    }
    try {
      this.stopBgm();
      const ctx = this._ensureContext();
      const buffer = this._buffers.get(key);
      if (!buffer || !this._bgmGain) {
        return;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;
      source.connect(this._bgmGain);
      source.start(0);
      this._currentBgm = source;
    } catch (error) {
      logger.error(`Failed to play BGM: ${key}`, error);
    }
  }

  stopBgm(): void {
    if (this._currentBgm) {
      try {
        this._currentBgm.stop();
      } catch {
        // ignore
      }
      this._currentBgm = null;
    }
  }

  setMusicVolume(volume: number): void {
    this._musicVolume = Math.max(0, Math.min(1, volume));
    if (this._bgmGain) {
      this._bgmGain.gain.value = this._musicVolume;
    }
  }

  setSfxVolume(volume: number): void {
    this._sfxVolume = Math.max(0, Math.min(1, volume));
    if (this._sfxGain) {
      this._sfxGain.gain.value = this._sfxVolume;
    }
  }

  setSoundEnabled(enabled: boolean): void {
    this._soundEnabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  get soundEnabled(): boolean {
    return this._soundEnabled;
  }

  get musicVolume(): number {
    return this._musicVolume;
  }

  get sfxVolume(): number {
    return this._sfxVolume;
  }

  destroy(): void {
    this.stopBgm();
    if (this._audioContext) {
      this._audioContext.close();
      this._audioContext = null;
    }
    this._buffers.clear();
  }
}
