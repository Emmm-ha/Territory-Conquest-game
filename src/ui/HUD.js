import { FACTIONS } from '../config/gameConfig.js';

// 游戏内HUD
export class HUD {
  constructor(scene) {
    this.scene = scene;
    this.elements = {};
    this.create();
  }

  create() {
    const scene = this.scene;

    // 顶部栏背景
    this.topBar = scene.add.graphics();
    this.topBar.fillStyle(0x0f3460, 0.9);
    this.topBar.fillRect(0, 0, scene.scale.width, 60);
    this.topBar.setDepth(100);

    // 阵营信息
    this.factionText = scene.add.text(16, 8, '', {
      fontSize: '18px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
    }).setDepth(101);

    // 游戏时间
    this.timeText = scene.add.text(scene.scale.width / 2, 8, '00:00', {
      fontSize: '20px', fontFamily: 'Arial', color: '#ffffff'
    }).setOrigin(0.5, 0).setDepth(101);

    // 倍速按钮
    this.speedBtn = this.createButton(scene.scale.width - 240, 12, '1x', () => {
      scene.toggleSpeed();
    });

    // 暂停按钮
    this.pauseBtn = this.createButton(scene.scale.width - 170, 12, '⏸', () => {
      scene.togglePause();
    });

    // 重新开始按钮
    this.restartBtn = this.createButton(scene.scale.width - 100, 12, '↻ Restart', () => {
      scene.restartGame();
    });

    // 左侧阵营统计
    this.factionStats = {};
    const factions = ['red', 'blue', 'green'];
    factions.forEach((f, i) => {
      const y = 75 + i * 30;
      const dot = scene.add.graphics().setDepth(100);
      dot.fillStyle(FACTIONS[f].color, 1);
      dot.fillCircle(20, y + 8, 8);
      const text = scene.add.text(36, y, `${FACTIONS[f].name}: 0`, {
        fontSize: '14px', fontFamily: 'Arial', color: '#ffffff'
      }).setDepth(101);
      this.factionStats[f] = { dot, text };
    });

    // 底部FPS
    this.fpsText = scene.add.text(10, scene.scale.height - 20, 'FPS: 0', {
      fontSize: '12px', fontFamily: 'Arial', color: '#aaaaaa'
    }).setDepth(101);
  }

  createButton(x, y, label, callback) {
    const scene = this.scene;
    const btn = scene.add.graphics().setDepth(101);
    btn.fillStyle(0x1a5276, 1);
    btn.fillRoundedRect(x, y, label.length > 2 ? 80 : 40, 32, 6);
    btn.lineStyle(1, 0x2980b9, 1);
    btn.strokeRoundedRect(x, y, label.length > 2 ? 80 : 40, 32, 6);

    const text = scene.add.text(
      x + (label.length > 2 ? 40 : 20),
      y + 16,
      label,
      { fontSize: '13px', fontFamily: 'Arial', color: '#ecf0f1' }
    ).setOrigin(0.5).setDepth(102);

    const hitArea = scene.add.rectangle(
      x + (label.length > 2 ? 40 : 20),
      y + 16,
      label.length > 2 ? 80 : 40,
      32
    ).setOrigin(0.5).setDepth(103).setInteractive({ useHandCursor: true });

    hitArea.on('pointerdown', () => {
      callback();
    });

    return { btn, text, hitArea };
  }

  update(gameTime, territories, speed, paused) {
    // 更新时间
    const minutes = Math.floor(gameTime / 60);
    const seconds = Math.floor(gameTime % 60);
    this.timeText.setText(
      `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    );

    // 更新阵营统计
    const factions = ['red', 'blue', 'green'];
    factions.forEach(f => {
      const count = territories.filter(t => t.owner === f).length;
      this.factionStats[f].text.setText(`${FACTIONS[f].name}: ${count}`);
    });

    // 更新倍速
    this.speedBtn.text.setText(`${speed}x`);
    this.pauseBtn.text.setText(paused ? '▶' : '⏸');

    // 更新FPS
    this.fpsText.setText(`FPS: ${Math.round(this.scene.game.loop.actualFps)}`);
  }

  setFaction(faction) {
    const f = FACTIONS[faction];
    this.factionText.setText(`Playing as ${f.name}`);
    this.factionText.setColor(f.colorHex);
  }

  destroy() {
    Object.values(this.elements).forEach(el => {
      if (el && el.destroy) el.destroy();
    });
  }
}
