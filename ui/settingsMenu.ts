/**
 * @file ui/settingsMenu.ts
 * @description 设置菜单，提供游戏配置界面
 * @author Senior Game Frontend Developer
 * @created 2026-06-05
 */

import { Menu } from './menu';
import { EventBus } from '../core/eventBus';
import { ConfigModel } from '../models/configModel';
import { getThemeNames, setTheme } from '../config/themes';
import { logger } from '../utils/logger';

export class SettingsMenu extends Menu {
  private _eventBus: EventBus;
  private _configModel: ConfigModel;
  private _selectedThemeIndex: number;
  private _themeNames: string[];

  constructor(eventBus: EventBus, configModel: ConfigModel) {
    super('设置');
    this._eventBus = eventBus;
    this._configModel = configModel;
    this._themeNames = getThemeNames();
    this._selectedThemeIndex = this._themeNames.indexOf(configModel.theme);
    if (this._selectedThemeIndex < 0) {
      this._selectedThemeIndex = 0;
    }
    this._setupButtons();
  }

  private _setupButtons(): void {
    const centerX = 400;
    const startY = 180;
    const btnWidth = 260;
    const btnHeight = 45;
    const gap = 60;

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY,
      width: btnWidth,
      height: btnHeight,
      text: `🎨 主题: ${this._getCurrentThemeName()}`,
      fontSize: 18,
      onClick: () => {
        this._cycleTheme();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap,
      width: btnWidth,
      height: btnHeight,
      text: `🔊 音效: ${this._configModel.soundEnabled ? '开启' : '关闭'}`,
      fontSize: 18,
      onClick: () => {
        this._configModel.update({ soundEnabled: !this._configModel.soundEnabled });
        this._refreshSoundButton();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 2,
      width: btnWidth,
      height: btnHeight,
      text: `👻 幽灵方块: ${this._configModel.ghostEnabled ? '开启' : '关闭'}`,
      fontSize: 18,
      onClick: () => {
        this._configModel.update({ ghostEnabled: !this._configModel.ghostEnabled });
        this._refreshGhostButton();
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 3,
      width: btnWidth,
      height: btnHeight,
      text: '🔄 恢复默认',
      fontSize: 18,
      onClick: () => {
        this._configModel.reset();
        this._refreshAllButtons();
        logger.info('Settings reset to defaults');
      },
    });

    this.addButton({
      x: centerX - btnWidth / 2,
      y: startY + gap * 4,
      width: btnWidth,
      height: btnHeight,
      text: '← 返回',
      fontSize: 18,
      onClick: () => {
        this.hide();
        this._eventBus.emit('menu:back', null);
      },
    });
  }

  private _getCurrentThemeName(): string {
    const themes: Record<string, string> = {
      default: '经典暗夜',
      neon: '霓虹闪烁',
      retro: '复古像素',
    };
    return themes[this._themeNames[this._selectedThemeIndex]] || this._themeNames[this._selectedThemeIndex];
  }

  private _cycleTheme(): void {
    this._selectedThemeIndex = (this._selectedThemeIndex + 1) % this._themeNames.length;
    const newTheme = this._themeNames[this._selectedThemeIndex];
    setTheme(newTheme);
    this._configModel.update({ theme: newTheme });
    this._refreshAllButtons();
    logger.info(`Theme changed to: ${newTheme}`);
  }

  private _refreshSoundButton(): void {
    const btn = this._buttons[1];
    btn.text = `🔊 音效: ${this._configModel.soundEnabled ? '开启' : '关闭'}`;
  }

  private _refreshGhostButton(): void {
    const btn = this._buttons[2];
    btn.text = `👻 幽灵方块: ${this._configModel.ghostEnabled ? '开启' : '关闭'}`;
  }

  private _refreshAllButtons(): void {
    this._buttons[0].text = `🎨 主题: ${this._getCurrentThemeName()}`;
    this._refreshSoundButton();
    this._refreshGhostButton();
    this.refreshTheme();
  }
}
