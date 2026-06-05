/**
 * @file config/constants.ts
 * @description 全局常量定义，包含游戏棋盘、方块、分数等所有常量
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

export const BOARD_WIDTH: number = 10;
export const BOARD_HEIGHT: number = 20;
export const CELL_SIZE: number = 30;
export const HIDDEN_ROWS: number = 2;

export const TETROMINO_SHAPES: Record<string, number[][][]> = {
  I: [
    [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
    [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
  ],
  O: [
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
  ],
  T: [
    [[0,1,0],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,1],[0,1,0]],
    [[0,1,0],[1,1,0],[0,1,0]],
  ],
  S: [
    [[0,1,1],[1,1,0],[0,0,0]],
    [[0,1,0],[0,1,1],[0,0,1]],
    [[0,0,0],[0,1,1],[1,1,0]],
    [[1,0,0],[1,1,0],[0,1,0]],
  ],
  Z: [
    [[1,1,0],[0,1,1],[0,0,0]],
    [[0,0,1],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,0],[0,1,1]],
    [[0,1,0],[1,1,0],[1,0,0]],
  ],
  J: [
    [[1,0,0],[1,1,1],[0,0,0]],
    [[0,1,1],[0,1,0],[0,1,0]],
    [[0,0,0],[1,1,1],[0,0,1]],
    [[0,1,0],[0,1,0],[1,1,0]],
  ],
  L: [
    [[0,0,1],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,0],[0,1,1]],
    [[0,0,0],[1,1,1],[1,0,0]],
    [[1,1,0],[0,1,0],[0,1,0]],
  ],
};

export const TETROMINO_COLORS: Record<string, string> = {
  I: '#00f0f0',
  O: '#f0f000',
  T: '#a000f0',
  S: '#00f000',
  Z: '#f00000',
  J: '#0000f0',
  L: '#f0a000',
};

export const TETROMINO_TYPES: string[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

export const SCORE_TABLE: Record<string, number> = {
  SINGLE: 100,
  DOUBLE: 300,
  TRIPLE: 500,
  TETRIS: 800,
  T_SPIN_SINGLE: 800,
  T_SPIN_DOUBLE: 1200,
  T_SPIN_TRIPLE: 1600,
  SOFT_DROP: 1,
  HARD_DROP: 2,
  COMBO_BONUS: 50,
  BACK_TO_BACK_MULTIPLIER: 1.5,
};

export const LEVEL_SPEEDS: number[] = [
  800, 720, 630, 550, 470, 380, 300, 220, 140, 100,
  80, 70, 60, 50, 40, 30, 20, 15, 10, 5,
];

export const GARBAGE_TABLE: Record<number, number> = {
  0: 0,
  1: 0,
  2: 1,
  3: 2,
  4: 4,
};

export const GAME_MODES: Record<string, string> = {
  CLASSIC: 'classic',
  SPRINT: 'sprint',
  BATTLE: 'battle',
  MARATHON: 'marathon',
};

export const SPRINT_LINES: number = 40;
export const MARATHON_LEVELS: number = 15;

export const MAX_NEXT_PIECES: number = 5;
export const LOCK_DELAY: number = 500;
export const MAX_LOCK_RESETS: number = 15;
export const DAS_DELAY: number = 170;
export const DAS_REPEAT: number = 50;
export const ARE_DELAY: number = 10;

export const CANVAS_WIDTH: number = 800;
export const CANVAS_HEIGHT: number = 640;

export const STORAGE_KEYS: Record<string, string> = {
  HIGH_SCORES: 'tetris_battle_high_scores',
  SETTINGS: 'tetris_battle_settings',
  REPLAYS: 'tetris_battle_replays',
  STATS: 'tetris_battle_stats',
};

export const EVENT_NAMES: Record<string, string> = {
  GAME_START: 'game:start',
  GAME_OVER: 'game:over',
  GAME_PAUSE: 'game:pause',
  GAME_RESUME: 'game:resume',
  PIECE_MOVE: 'piece:move',
  PIECE_ROTATE: 'piece:rotate',
  PIECE_LOCK: 'piece:lock',
  PIECE_HOLD: 'piece:hold',
  LINES_CLEAR: 'lines:clear',
  GARBAGE_ADD: 'garbage:add',
  GARBAGE_SEND: 'garbage:send',
  SCORE_UPDATE: 'score:update',
  LEVEL_UP: 'level:up',
  COMBO_UPDATE: 'combo:update',
  STATE_CHANGE: 'state:change',
  INPUT_KEY_DOWN: 'input:keydown',
  INPUT_KEY_UP: 'input:keyup',
  BATTLE_READY: 'battle:ready',
  BATTLE_ATTACK: 'battle:attack',
  BATTLE_DEFEND: 'battle:defend',
  BATTLE_END: 'battle:end',
  REPLAY_START: 'replay:start',
  REPLAY_STOP: 'replay:stop',
  REPLAY_FRAME: 'replay:frame',
};
