/**
 * @file ui/hud.ts
 * @description 信息显示界面，显示分数、等级、连击等游戏信息
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { Text } from './components/text';
import { ProgressBar } from './components/progressBar';
import { StateModel } from '../models/stateModel';
import { DataModel } from '../models/dataModel';
import { SpriteManager } from '../resources/spriteManager';
import { getCurrentTheme, type ThemeConfig } from '../config/themes';
import { CELL_SIZE, BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, TETROMINO_SHAPES, TETROMINO_COLORS, MAX_NEXT_PIECES } from '../config/constants';
import { formatScore, formatTime } from '../utils/helpers';
import { EventBus } from '../core/eventBus';
import { EVENT_NAMES } from '../config/constants';

export class Hud {
  private _stateModel: StateModel;
  private _dataModel: DataModel;
  private _spriteManager: SpriteManager;
  private _eventBus: EventBus;
  private _theme: ThemeConfig;
  private _visible: boolean;
  private _comboText: string;
  private _comboTimer: number;
  private _actionText: string;
  private _actionTimer: number;

  private _scoreText: Text;
  private _levelText: Text;
  private _linesText: Text;
  private _timeText: Text;
  private _comboDisplay: Text;
  private _actionDisplay: Text;

  constructor(stateModel: StateModel, dataModel: DataModel, spriteManager: SpriteManager, eventBus: EventBus) {
    this._stateModel = stateModel;
    this._dataModel = dataModel;
    this._spriteManager = spriteManager;
    this._eventBus = eventBus;
    this._theme = getCurrentTheme();
    this._visible = false;
    this._comboText = '';
    this._comboTimer = 0;
    this._actionText = '';
    this._actionTimer = 0;

    const panelX = 370;
    this._scoreText = new Text({ x: panelX, y: 20, text: '0', fontSize: 28, bold: true });
    this._levelText = new Text({ x: panelX, y: 70, text: '1', fontSize: 20 });
    this._linesText = new Text({ x: panelX, y: 110, text: '0', fontSize: 20 });
    this._timeText = new Text({ x: panelX, y: 150, text: '00:00.00', fontSize: 18 });
    this._comboDisplay = new Text({ x: 160, y: 300, text: '', fontSize: 32, bold: true, align: 'center', color: this._theme.warning });
    this._actionDisplay = new Text({ x: 160, y: 260, text: '', fontSize: 24, bold: true, align: 'center', color: this._theme.accent });

    this._setupEventListeners();
  }

  private _setupEventListeners(): void {
    this._eventBus.on(EVENT_NAMES.COMBO_UPDATE, (data) => {
      const combo = data as number;
      this._comboText = `${combo} COMBO!`;
      this._comboTimer = 1500;
    });
    this._eventBus.on(EVENT_NAMES.LINES_CLEAR, (data) => {
      const d = data as { count: number; action: string };
      const labels: Record<string, string> = {
        SINGLE: 'SINGLE',
        DOUBLE: 'DOUBLE',
        TRIPLE: 'TRIPLE',
        TETRIS: 'TETRIS!',
        T_SPIN_SINGLE: 'T-SPIN!',
        T_SPIN_DOUBLE: 'T-SPIN DOUBLE!',
        T_SPIN_TRIPLE: 'T-SPIN TRIPLE!',
      };
      this._actionText = labels[d.action] || '';
      this._actionTimer = 1200;
    });
  }

  update(deltaTime: number): void {
    if (this._comboTimer > 0) {
      this._comboTimer -= deltaTime;
      if (this._comboTimer <= 0) {
        this._comboText = '';
      }
    }
    if (this._actionTimer > 0) {
      this._actionTimer -= deltaTime;
      if (this._actionTimer <= 0) {
        this._actionText = '';
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this._visible) {
      return;
    }
    this._renderBoard(ctx);
    this._renderCurrentPiece(ctx);
    this._renderGhostPiece(ctx);
    this._renderInfoPanel(ctx);
    this._renderNextPieces(ctx);
    this._renderHoldPiece(ctx);
    this._renderPendingGarbage(ctx);
    this._renderComboAndAction(ctx);
  }

  private _renderBoard(ctx: CanvasRenderingContext2D): void {
    const offsetX = 20;
    const offsetY = 20;
    const boardWidth = BOARD_WIDTH * CELL_SIZE;
    const boardHeight = BOARD_HEIGHT * CELL_SIZE;
    ctx.fillStyle = this._theme.boardBackground;
    ctx.fillRect(offsetX, offsetY, boardWidth, boardHeight);
    ctx.strokeStyle = this._theme.gridLine;
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(offsetX + x * CELL_SIZE, offsetY);
      ctx.lineTo(offsetX + x * CELL_SIZE, offsetY + boardHeight);
      ctx.stroke();
    }
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + y * CELL_SIZE);
      ctx.lineTo(offsetX + boardWidth, offsetY + y * CELL_SIZE);
      ctx.stroke();
    }
    const board = this._dataModel.board;
    for (let y = HIDDEN_ROWS; y < board.length; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const cell = board[y][x];
        if (cell.filled) {
          const type = cell.garbage ? 'garbage' : this._getColorType(cell.color);
          this._spriteManager.drawBlock(ctx, offsetX + x * CELL_SIZE, offsetY + (y - HIDDEN_ROWS) * CELL_SIZE, type);
        }
      }
    }
    ctx.strokeStyle = this._theme.panelBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(offsetX, offsetY, boardWidth, boardHeight);
  }

  private _getColorType(color: string): string {
    for (const [type, c] of Object.entries(TETROMINO_COLORS)) {
      if (c === color) {
        return type;
      }
    }
    return 'garbage';
  }

  private _renderCurrentPiece(ctx: CanvasRenderingContext2D): void {
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return;
    }
    const offsetX = 20;
    const offsetY = 20;
    const shape = TETROMINO_SHAPES[piece.type][piece.rotation];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (!shape[row][col]) {
          continue;
        }
        const px = offsetX + (piece.x + col) * CELL_SIZE;
        const py = offsetY + (piece.y + row - HIDDEN_ROWS) * CELL_SIZE;
        if (py >= offsetY) {
          this._spriteManager.drawBlock(ctx, px, py, piece.type);
        }
      }
    }
  }

  private _renderGhostPiece(ctx: CanvasRenderingContext2D): void {
    const piece = this._dataModel.currentPiece;
    if (!piece) {
      return;
    }
    const ghostY = this._dataModel.getGhostY();
    if (ghostY === piece.y) {
      return;
    }
    const offsetX = 20;
    const offsetY = 20;
    const shape = TETROMINO_SHAPES[piece.type][piece.rotation];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (!shape[row][col]) {
          continue;
        }
        const px = offsetX + (piece.x + col) * CELL_SIZE;
        const py = offsetY + (ghostY + row - HIDDEN_ROWS) * CELL_SIZE;
        if (py >= offsetY) {
          this._spriteManager.drawBlock(ctx, px, py, piece.type, true);
        }
      }
    }
  }

  private _renderInfoPanel(ctx: CanvasRenderingContext2D): void {
    const panelX = 370;
    ctx.fillStyle = this._theme.panelBackground;
    ctx.fillRect(panelX - 10, 10, 200, 200);
    ctx.strokeStyle = this._theme.panelBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX - 10, 10, 200, 200);

    ctx.fillStyle = this._theme.textSecondary;
    ctx.font = '14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('分数', panelX, 18);
    this._scoreText.text = formatScore(this._stateModel.score);
    this._scoreText.render(ctx);

    ctx.fillStyle = this._theme.textSecondary;
    ctx.fillText('等级', panelX, 62);
    this._levelText.text = `${this._stateModel.level}`;
    this._levelText.y = 72;
    this._levelText.render(ctx);

    ctx.fillStyle = this._theme.textSecondary;
    ctx.fillText('消行', panelX, 102);
    this._linesText.text = `${this._stateModel.lines}`;
    this._linesText.y = 112;
    this._linesText.render(ctx);

    ctx.fillStyle = this._theme.textSecondary;
    ctx.fillText('时间', panelX, 142);
    this._timeText.text = formatTime(this._stateModel.elapsedTime);
    this._timeText.y = 152;
    this._timeText.render(ctx);
  }

  private _renderNextPieces(ctx: CanvasRenderingContext2D): void {
    const panelX = 600;
    const panelY = 20;
    ctx.fillStyle = this._theme.panelBackground;
    ctx.fillRect(panelX - 10, panelY - 10, 180, 400);
    ctx.strokeStyle = this._theme.panelBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX - 10, panelY - 10, 180, 400);
    ctx.fillStyle = this._theme.textSecondary;
    ctx.font = '14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('NEXT', panelX, panelY + 5);

    const nextQueue = this._dataModel.nextQueue;
    const count = Math.min(nextQueue.length, MAX_NEXT_PIECES);
    for (let i = 0; i < count; i++) {
      const type = nextQueue[i];
      const shape = TETROMINO_SHAPES[type][0];
      const previewSize = 20;
      const yOff = panelY + 25 + i * 70;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (!shape[row][col]) {
            continue;
          }
          this._spriteManager.drawBlock(
            ctx,
            panelX + col * previewSize,
            yOff + row * previewSize,
            type,
          );
        }
      }
    }
  }

  private _renderHoldPiece(ctx: CanvasRenderingContext2D): void {
    const panelX = 600;
    const panelY = 440;
    ctx.fillStyle = this._theme.panelBackground;
    ctx.fillRect(panelX - 10, panelY - 10, 180, 100);
    ctx.strokeStyle = this._theme.panelBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX - 10, panelY - 10, 180, 100);
    ctx.fillStyle = this._theme.textSecondary;
    ctx.font = '14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HOLD', panelX, panelY + 5);

    const holdType = this._dataModel.holdPieceType;
    if (holdType) {
      const shape = TETROMINO_SHAPES[holdType][0];
      const previewSize = 20;
      const yOff = panelY + 25;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (!shape[row][col]) {
            continue;
          }
          this._spriteManager.drawBlock(
            ctx,
            panelX + col * previewSize,
            yOff + row * previewSize,
            holdType,
          );
        }
      }
    }
  }

  private _renderPendingGarbage(ctx: CanvasRenderingContext2D): void {
    const pending = this._dataModel.pendingGarbage;
    if (pending <= 0) {
      return;
    }
    const barX = 15;
    const barY = 20;
    const barWidth = 4;
    const maxBarHeight = BOARD_HEIGHT * CELL_SIZE;
    const barHeight = Math.min(pending * CELL_SIZE, maxBarHeight);
    ctx.fillStyle = this._theme.danger;
    ctx.fillRect(barX, barY + maxBarHeight - barHeight, barWidth, barHeight);
  }

  private _renderComboAndAction(ctx: CanvasRenderingContext2D): void {
    if (this._actionText) {
      this._actionDisplay.text = this._actionText;
      this._actionDisplay.alpha = Math.min(1, this._actionTimer / 300);
      this._actionDisplay.render(ctx);
    }
    if (this._comboText) {
      this._comboDisplay.text = this._comboText;
      this._comboDisplay.alpha = Math.min(1, this._comboTimer / 300);
      this._comboDisplay.render(ctx);
    }
  }

  show(): void {
    this._visible = true;
  }

  hide(): void {
    this._visible = false;
  }

  get visible(): boolean {
    return this._visible;
  }
}
