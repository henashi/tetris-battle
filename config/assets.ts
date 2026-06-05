/**
 * @file config/assets.ts
 * @description 资源路径配置，定义所有游戏资源的路径映射
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export interface AssetPath {
  key: string;
  src: string;
  type: 'image' | 'audio';
}

const ASSET_BASE: string = '/assets';

export const IMAGE_ASSETS: AssetPath[] = [
  { key: 'bg_classic', src: `${ASSET_BASE}/images/bg_classic.png`, type: 'image' },
  { key: 'bg_battle', src: `${ASSET_BASE}/images/bg_battle.png`, type: 'image' },
  { key: 'logo', src: `${ASSET_BASE}/images/logo.png`, type: 'image' },
  { key: 'particles', src: `${ASSET_BASE}/images/particles.png`, type: 'image' },
];

export const AUDIO_ASSETS: AssetPath[] = [
  { key: 'bgm_classic', src: `${ASSET_BASE}/audio/bgm_classic.mp3`, type: 'audio' },
  { key: 'bgm_battle', src: `${ASSET_BASE}/audio/bgm_battle.mp3`, type: 'audio' },
  { key: 'sfx_move', src: `${ASSET_BASE}/audio/sfx_move.ogg`, type: 'audio' },
  { key: 'sfx_rotate', src: `${ASSET_BASE}/audio/sfx_rotate.ogg`, type: 'audio' },
  { key: 'sfx_drop', src: `${ASSET_BASE}/audio/sfx_drop.ogg`, type: 'audio' },
  { key: 'sfx_clear', src: `${ASSET_BASE}/audio/sfx_clear.ogg`, type: 'audio' },
  { key: 'sfx_tetris', src: `${ASSET_BASE}/audio/sfx_tetris.ogg`, type: 'audio' },
  { key: 'sfx_hold', src: `${ASSET_BASE}/audio/sfx_hold.ogg`, type: 'audio' },
  { key: 'sfx_levelup', src: `${ASSET_BASE}/audio/sfx_levelup.ogg`, type: 'audio' },
  { key: 'sfx_gameover', src: `${ASSET_BASE}/audio/sfx_gameover.ogg`, type: 'audio' },
  { key: 'sfx_combo', src: `${ASSET_BASE}/audio/sfx_combo.ogg`, type: 'audio' },
  { key: 'sfx_garbage', src: `${ASSET_BASE}/audio/sfx_garbage.ogg`, type: 'audio' },
];

export const ALL_ASSETS: AssetPath[] = [...IMAGE_ASSETS, ...AUDIO_ASSETS];

export function getAssetPath(key: string): string {
  const asset = ALL_ASSETS.find((a) => a.key === key);
  if (!asset) {
    return '';
  }
  return asset.src;
}

export function getAssetsByType(type: 'image' | 'audio'): AssetPath[] {
  return ALL_ASSETS.filter((a) => a.type === type);
}
