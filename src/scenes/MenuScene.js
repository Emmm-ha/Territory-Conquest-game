import Phaser from 'phaser';
import { FACTIONS, GAME_CONFIG } from '../config/gameConfig.js';
import { Storage } from '../utils/Storage.js';
import { AudioManager } from '../audio/AudioManager.js';

// 主菜单场景
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
    this.selectedFaction = 'red';
    this.selectedDifficulty = 'normal';
  }

  create() {
    this.storage = new Storage();
    const data = this.storage.load();
    this.selectedFaction = data.lastFaction || 'red';
    this.selectedDifficulty = data.lastDifficulty || 'normal';

    this.audio = new AudioManager();

    const cx = GAME_CONFIG.width / 2;
    const cy = GAME_CONFIG.height / 2;

    // 背景
    this.add.graphics()
      .fillStyle(0x16213e, 1)
      .fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

    // 标题
    this.add.text(cx, 80, 'TERRITORY CONQUEST', {
      fontSize: '48px',
      fontFamily: 'Arial',
      color: '#e94560',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(cx, 135, '领土征服 - 实时策略游戏', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#a2a8d3'
    }).setOrigin(0.5);

    // 选择阵营
    this.add.text(cx, 200, '选择阵营', {
      fontSize: '22px', fontFamily: 'Arial', color: '#ecf0f1', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.factionButtons = {};
    const factionList = ['red', 'blue', 'green'];
    factionList.forEach((f, i) => {
      const bx = cx - 180 + i * 180;
      const by = 250;
      const faction = FACTIONS[f];
      const bg = this.add.graphics();
      bg.fillStyle(faction.color, 0.3);
      bg.fillRoundedRect(bx - 60, by - 25, 120, 50, 8);
      bg.lineStyle(3, faction.color, 1);
      bg.strokeRoundedRect(bx - 60, by - 25, 120, 50, 8);

      const txt = this.add.text(bx, by, faction.name, {
        fontSize: '20px', fontFamily: 'Arial', color: faction.colorHex, fontStyle: 'bold'
      }).setOrigin(0.5);

      const hit = this.add.rectangle(bx, by, 120, 50).setOrigin(0.5)
        .setInteractive({ useHandCursor: true }).setAlpha(0.001);

      hit.on('pointerdown', () => {
        this.audio.init();
        this.audio.playClick();
        this.selectedFaction = f;
        this.updateFactionSelection();
      });

      this.factionButtons[f] = { bg, txt, hit };
    });

    this.updateFactionSelection();

    // 选择难度
    this.add.text(cx, 330, '选择难度', {
      fontSize: '22px', fontFamily: 'Arial', color: '#ecf0f1', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.diffButtons = {};
    const diffList = ['easy', 'normal', 'hard'];
    const diffLabels = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
    const diffColors = { easy: 0x2ecc71, normal: 0xf39c12, hard: 0xe74c3c };
    diffList.forEach((d, i) => {
      const bx = cx - 180 + i * 180;
      const by = 380;
      const bg = this.add.graphics();
      bg.fillStyle(diffColors[d], 0.2);
      bg.fillRoundedRect(bx - 60, by - 22, 120, 44, 8);
      bg.lineStyle(2, diffColors[d], 0.5);
      bg.strokeRoundedRect(bx - 60, by - 22, 120, 44, 8);

      const txt = this.add.text(bx, by, diffLabels[d], {
        fontSize: '18px', fontFamily: 'Arial', color: '#ecf0f1'
      }).setOrigin(0.5);

      const hit = this.add.rectangle(bx, by, 120, 44).setOrigin(0.5)
        .setInteractive({ useHandCursor: true }).setAlpha(0.001);

      hit.on('pointerdown', () => {
        this.audio.init();
        this.audio.playClick();
        this.selectedDifficulty = d;
        this.updateDiffSelection();
      });

      this.diffButtons[d] = { bg, txt, hit, color: diffColors[d] };
    });
    this.updateDiffSelection();

    // 开始游戏按钮
    const startBtnBg = this.add.graphics();
    startBtnBg.fillStyle(0xe94560, 1);
    startBtnBg.fillRoundedRect(cx - 100, 440, 200, 55, 10);
    startBtnBg.lineStyle(2, 0xff6b81, 1);
    startBtnBg.strokeRoundedRect(cx - 100, 440, 200, 55, 10);

    const startTxt = this.add.text(cx, 467, 'START GAME', {
      fontSize: '22px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5);

    const startHit = this.add.rectangle(cx, 467, 200, 55).setOrigin(0.5)
      .setInteractive({ useHandCursor: true }).setAlpha(0.001);

    startHit.on('pointerdown', () => {
      this.audio.init();
      this.audio.playClick();
      // 保存设置
      this.storage.save({
        ...this.storage.load(),
        lastFaction: this.selectedFaction,
        lastDifficulty: this.selectedDifficulty
      });
      this.scene.start('GameScene', {
        playerFaction: this.selectedFaction,
        difficulty: this.selectedDifficulty
      });
    });

    // 统计信息
    const stats = this.storage.load();
    const winRate = this.storage.getWinRate();
    this.add.text(cx, 540, `Games: ${stats.gamesPlayed}  |  Wins: ${stats.wins}  |  Win Rate: ${winRate}%`, {
      fontSize: '14px', fontFamily: 'Arial', color: '#7f8c8d'
    }).setOrigin(0.5);

    // 音效开关
    this.soundBtn = this.add.text(cx, 580, `Sound: ${this.audio.enabled ? 'ON' : 'OFF'}`, {
      fontSize: '14px', fontFamily: 'Arial', color: '#95a5a6'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.soundBtn.on('pointerdown', () => {
      this.audio.init();
      const enabled = this.audio.toggle();
      this.soundBtn.setText(`Sound: ${enabled ? 'ON' : 'OFF'}`);
    });

    // 操作说明
    this.add.text(cx, 640, 'Click your territory, then click target to send troops (50%)', {
      fontSize: '13px', fontFamily: 'Arial', color: '#566573'
    }).setOrigin(0.5);
  }

  updateFactionSelection() {
    Object.entries(this.factionButtons).forEach(([key, btn]) => {
      const selected = key === this.selectedFaction;
      const faction = FACTIONS[key];
      btn.bg.clear();
      btn.bg.fillStyle(faction.color, selected ? 0.6 : 0.2);
      btn.bg.fillRoundedRect(btn.txt.x - 60, btn.txt.y - 25, 120, 50, 8);
      btn.bg.lineStyle(selected ? 4 : 2, faction.color, selected ? 1 : 0.5);
      btn.bg.strokeRoundedRect(btn.txt.x - 60, btn.txt.y - 25, 120, 50, 8);
    });
  }

  updateDiffSelection() {
    const diffLabels = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
    Object.entries(this.diffButtons).forEach(([key, btn]) => {
      const selected = key === this.selectedDifficulty;
      btn.bg.clear();
      btn.bg.fillStyle(btn.color, selected ? 0.5 : 0.2);
      btn.bg.fillRoundedRect(btn.txt.x - 60, btn.txt.y - 22, 120, 44, 8);
      btn.bg.lineStyle(selected ? 3 : 1, btn.color, selected ? 1 : 0.5);
      btn.bg.strokeRoundedRect(btn.txt.x - 60, btn.txt.y - 22, 120, 44, 8);
    });
  }
}
