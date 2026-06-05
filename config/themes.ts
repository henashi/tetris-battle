/**
 * @file config/themes.ts
 * @description 主题/样式配置，定义游戏界面的颜色方案和视觉风格
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export interface ThemeConfig {
  name: string;
  displayName: string;
  background: string;
  boardBackground: string;
  gridLine: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentHover: string;
  danger: string;
  success: string;
  warning: string;
  panelBackground: string;
  panelBorder: string;
  ghostOpacity: number;
  lockFlashColor: string;
  lineClearFlashColor: string;
  garbageColor: string;
  particleColors: string[];
}

const DEFAULT_THEME: ThemeConfig = {
  name: 'default',
  displayName: '经典暗夜',
  background: '#0a0a1a',
  boardBackground: '#111122',
  gridLine: '#1a1a3a',
  textPrimary: '#e0e0ff',
  textSecondary: '#8888aa',
  accent: '#00ccff',
  accentHover: '#33ddff',
  danger: '#ff3355',
  success: '#33ff88',
  warning: '#ffaa33',
  panelBackground: 'rgba(20, 20, 50, 0.9)',
  panelBorder: 'rgba(0, 204, 255, 0.3)',
  ghostOpacity: 0.25,
  lockFlashColor: 'rgba(255, 255, 255, 0.6)',
  lineClearFlashColor: 'rgba(255, 255, 255, 0.8)',
  garbageColor: '#555566',
  particleColors: ['#00ccff', '#ff3355', '#33ff88', '#ffaa33', '#a000f0'],
};

const NEON_THEME: ThemeConfig = {
  name: 'neon',
  displayName: '霓虹闪烁',
  background: '#050510',
  boardBackground: '#0a0a20',
  gridLine: '#15153a',
  textPrimary: '#ff00ff',
  textSecondary: '#aa00aa',
  accent: '#00ffff',
  accentHover: '#66ffff',
  danger: '#ff0066',
  success: '#00ff66',
  warning: '#ffff00',
  panelBackground: 'rgba(10, 5, 20, 0.95)',
  panelBorder: 'rgba(255, 0, 255, 0.4)',
  ghostOpacity: 0.2,
  lockFlashColor: 'rgba(0, 255, 255, 0.5)',
  lineClearFlashColor: 'rgba(255, 0, 255, 0.7)',
  garbageColor: '#333355',
  particleColors: ['#ff00ff', '#00ffff', '#ffff00', '#00ff66', '#ff0066'],
};

const RETRO_THEME: ThemeConfig = {
  name: 'retro',
  displayName: '复古像素',
  background: '#1a1a2e',
  boardBackground: '#16213e',
  gridLine: '#0f3460',
  textPrimary: '#e94560',
  textSecondary: '#533483',
  accent: '#e94560',
  accentHover: '#ff6b81',
  danger: '#ff4757',
  success: '#2ed573',
  warning: '#ffa502',
  panelBackground: 'rgba(22, 33, 62, 0.95)',
  panelBorder: 'rgba(233, 69, 96, 0.4)',
  ghostOpacity: 0.3,
  lockFlashColor: 'rgba(233, 69, 96, 0.5)',
  lineClearFlashColor: 'rgba(233, 69, 96, 0.8)',
  garbageColor: '#0f3460',
  particleColors: ['#e94560', '#533483', '#ffa502', '#2ed573', '#0f3460'],
};

export const THEMES: Record<string, ThemeConfig> = {
  default: DEFAULT_THEME,
  neon: NEON_THEME,
  retro: RETRO_THEME,
};

let currentThemeName: string = 'default';

export function getCurrentTheme(): ThemeConfig {
  return THEMES[currentThemeName] || DEFAULT_THEME;
}

export function setTheme(name: string): boolean {
  if (THEMES[name]) {
    currentThemeName = name;
    return true;
  }
  return false;
}

export function getThemeNames(): string[] {
  return Object.keys(THEMES);
}

export function getTheme(name: string): ThemeConfig | null {
  return THEMES[name] || null;
}
