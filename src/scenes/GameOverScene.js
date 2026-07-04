import Phaser from 'phaser';
import { FACTIONS, GAME_CONFIG } from '../config/gameConfig.js';
import { Storage } from '../utils/Storage.js';

// 游戏结束场景
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.winner = data.winner;
    this.playerFaction = data.playerFaction;
    this.gameTime = data.gameTime;
    this.difficulty = data.difficulty;
  }

  create() {
    const storage = new Storage();
    const cx = GAME_CONFIG.width / 2;
    const cy = GAME_CONFIG.height / 2;
    const isVictory = this.winner === this.playerFaction;

    // 背景
    this.add.graphics()
      .fillStyle(0x16213e, 1)
      .fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

    // 结果文字
    const resultText = isVictory ? 'VICTORY' : 'DEFEAT';
    const resultColor = isVictory ? '#ffd700' : '#e74c3c';
    this.add.text(cx, cy - 140, resultText, {
      fontSize: '64px',
      fontFamily: 'Arial',
      color: resultColor,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // 阵营信息
    const winnerFaction = FACTIONS[this.winner];
    this.add.text(cx, cy - 60, `${winnerFaction.name} Wins!`, {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: winnerFaction.colorHex,
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // 游戏统计
    const minutes = Math.floor(this.gameTime / 60);
    const seconds = Math.floor(this.gameTime % 60);
    const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    this.add.text(cx, cy - 10, `Game Time: ${timeStr}`, {
      fontSize: '18px', fontFamily: 'Arial', color: '#ecf0f1'
    }).setOrigin(0.5);

    this.add.text(cx, cy + 20, `Difficulty: ${this.difficulty}`, {
      fontSize: '16px', fontFamily: 'Arial', color: '#bdc3c7'
    }).setOrigin(0.5);

    // 总体统计
    const stats = storage.load();
    const winRate = storage.getWinRate();
    this.add.text(cx, cy + 60, `Total: ${stats.gamesPlayed} games | ${stats.wins} wins | ${winRate}% win rate`, {
      fontSize: '14px', fontFamily: 'Arial', color: '#7f8c8d'
    }).setOrigin(0.5);

    // 重新开始按钮
    this.createButton(cx - 110, cy + 120, 'Play Again', () => {
      this.scene.start('GameScene', {
        playerFaction: this.playerFaction,
        difficulty: this.difficulty
      });
    });

    // 返回菜单按钮
    this.createButton(cx + 110, cy + 120, 'Menu', () => {
      this.scene.start('MenuScene');
    });
  }

  createButton(x, y, label, callback) {
    const bg = this.add.graphics();
    bg.fillStyle(0x1a5276, 1);
    bg.fillRoundedRect(x - 70, y - 20, 140, 40, 8);
    bg.lineStyle(2, 0x2980b9, 1);
    bg.strokeRoundedRect(x - 70, y - 20, 140, 40, 8);

    const txt = this.add.text(x, y, label, {
      fontSize: '16px', fontFamily: 'Arial', color: '#ecf0f1', fontStyle: 'bold'
    }).setOrigin(0.5);

    const hit = this.add.rectangle(x, y, 140, 40).setOrigin(0.5)
      .setInteractive({ useHandCursor: true }).setAlpha(0.001);

    hit.on('pointerdown', callback);
  }
}
