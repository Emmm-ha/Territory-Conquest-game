import { FACTIONS } from '../config/gameConfig.js';

// 悬停提示框
export class Tooltip {
  constructor(scene) {
    this.scene = scene;
    this.visible = false;
    this.create();
  }

  create() {
    const scene = this.scene;
    this.container = scene.add.container(0, 0).setDepth(200).setVisible(false);

    this.bg = scene.add.graphics();
    this.container.add(this.bg);

    this.ownerText = scene.add.text(10, 8, '', {
      fontSize: '14px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
    });
    this.container.add(this.ownerText);

    this.pointsText = scene.add.text(10, 28, '', {
      fontSize: '13px', fontFamily: 'Arial', color: '#ecf0f1'
    });
    this.container.add(this.pointsText);

    this.growText = scene.add.text(10, 46, '', {
      fontSize: '12px', fontFamily: 'Arial', color: '#bdc3c7'
    });
    this.container.add(this.growText);
  }

  show(territory, x, y) {
    const f = FACTIONS[territory.owner];
    this.ownerText.setText(`${f.name} Territory`);
    this.ownerText.setColor(f.colorHex);
    this.pointsText.setText(`Troops: ${Math.floor(territory.points)} / ${territory.maxPoints}`);
    this.growText.setText(`Growth: +${territory.growRate}/s`);

    // 背景
    this.bg.clear();
    this.bg.fillStyle(0x1a1a2e, 0.95);
    this.bg.fillRoundedRect(0, 0, 160, 68, 6);
    this.bg.lineStyle(2, f.color, 1);
    this.bg.strokeRoundedRect(0, 0, 160, 68, 6);

    // 位置
    const px = Math.min(x + 15, this.scene.scale.width - 170);
    const py = Math.min(y - 30, this.scene.scale.height - 80);
    this.container.setPosition(px, py);
    this.container.setVisible(true);
    this.visible = true;
  }

  hide() {
    this.container.setVisible(false);
    this.visible = false;
  }
}
