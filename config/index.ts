/**
 * @file config/index.ts
 * @description 配置模块入口，导出所有配置
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export { settings, type GameSettings } from './settings';
export {
  BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE, HIDDEN_ROWS,
  TETROMINO_SHAPES, TETROMINO_COLORS, TETROMINO_TYPES,
  SCORE_TABLE, LEVEL_SPEEDS, GARBAGE_TABLE,
  GAME_MODES, SPRINT_LINES, MARATHON_LEVELS,
  MAX_NEXT_PIECES, LOCK_DELAY, MAX_LOCK_RESETS,
  DAS_DELAY, DAS_REPEAT, ARE_DELAY,
  CANVAS_WIDTH, CANVAS_HEIGHT,
  STORAGE_KEYS, EVENT_NAMES,
} from './constants';
export { ALL_ASSETS, IMAGE_ASSETS, AUDIO_ASSETS, getAssetPath, getAssetsByType, type AssetPath } from './assets';
export {
  THEMES, getCurrentTheme, setTheme, getThemeNames, getTheme,
  type ThemeConfig,
} from './themes';
