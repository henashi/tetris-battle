/**
 * @file resources/assetManager.ts
 * @description 资源管理器，加载和缓存所有游戏资源
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { logger } from '../utils/logger';
import { ALL_ASSETS, type AssetPath } from '../config/assets';

export class AssetManager {
  private _images: Map<string, HTMLImageElement>;
  private _loadedCount: number;
  private _totalCount: number;
  private _loading: boolean;

  constructor() {
    this._images = new Map();
    this._loadedCount = 0;
    this._totalCount = 0;
    this._loading = false;
  }

  async loadAll(onProgress?: (loaded: number, total: number) => void): Promise<void> {
    if (this._loading) {
      return;
    }
    this._loading = true;
    this._loadedCount = 0;
    const imageAssets = ALL_ASSETS.filter((a) => a.type === 'image');
    this._totalCount = imageAssets.length;
    if (this._totalCount === 0) {
      this._loading = false;
      return;
    }
    const promises = imageAssets.map((asset) => this._loadImage(asset, onProgress));
    await Promise.allSettled(promises);
    this._loading = false;
    logger.info(`AssetManager: loaded ${this._loadedCount}/${this._totalCount} images`);
  }

  private _loadImage(asset: AssetPath, onProgress?: (loaded: number, total: number) => void): Promise<void> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this._images.set(asset.key, img);
        this._loadedCount++;
        if (onProgress) {
          onProgress(this._loadedCount, this._totalCount);
        }
        resolve();
      };
      img.onerror = () => {
        logger.warn(`Failed to load image: ${asset.src}`);
        this._loadedCount++;
        if (onProgress) {
          onProgress(this._loadedCount, this._totalCount);
        }
        resolve();
      };
      img.src = asset.src;
    });
  }

  getImage(key: string): HTMLImageElement | null {
    return this._images.get(key) || null;
  }

  get loadedCount(): number {
    return this._loadedCount;
  }

  get totalCount(): number {
    return this._totalCount;
  }

  get isLoading(): boolean {
    return this._loading;
  }

  get progress(): number {
    if (this._totalCount === 0) {
      return 1;
    }
    return this._loadedCount / this._totalCount;
  }

  clear(): void {
    this._images.clear();
    this._loadedCount = 0;
    this._totalCount = 0;
  }
}
